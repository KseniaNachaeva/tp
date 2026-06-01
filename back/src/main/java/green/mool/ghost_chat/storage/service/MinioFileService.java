package green.mool.ghost_chat.storage.service;

import green.mool.ghost_chat.config.MinioConfig;
import green.mool.ghost_chat.storage.dto.CreatePresignedUploadRequest;
import green.mool.ghost_chat.storage.dto.PresignedUrlResponse;
import green.mool.ghost_chat.storage.entity.Attachment;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.Http.Method;
import io.minio.MinioClient;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class MinioFileService {

    private final MinioClient minioClient;
    private final MinioConfig minioConfig;

    public MinioFileService(MinioClient minioClient, MinioConfig minioConfig) {
        this.minioClient = minioClient;
        this.minioConfig = minioConfig;
    }

    public PresignedUrlResponse createUploadUrl(
            String username,
            CreatePresignedUploadRequest request
    ) {
        String s3Key = "uploads/%s/%s-%s".formatted(
                username,
                UUID.randomUUID(),
                sanitizeFileName(request.getFileName())
        );

        return createPresignedUrl(s3Key, Method.PUT);
    }

    public PresignedUrlResponse createDownloadUrl(Attachment attachment) {
        return createPresignedUrl(attachment.getS3Key(), Method.GET);
    }

    private PresignedUrlResponse createPresignedUrl(String s3Key, Method method) {
        try {
            int expirySeconds = Math.toIntExact(minioConfig.getPresignedTtl().toSeconds());
            String url = minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(method)
                            .bucket(minioConfig.getBucket())
                            .object(s3Key)
                            .expiry(expirySeconds, TimeUnit.SECONDS)
                            .build()
            );

            return new PresignedUrlResponse(
                    s3Key,
                    url,
                    method.name(),
                    Instant.now().plus(minioConfig.getPresignedTtl())
            );
        } catch (Exception exception) {
            throw new IllegalStateException("Could not create MinIO presigned URL", exception);
        }
    }

    private String sanitizeFileName(String fileName) {
        String normalized = fileName.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9._-]+", "-")
                .replaceAll("-{2,}", "-");

        if (normalized.isBlank() || normalized.equals(".") || normalized.equals("..")) {
            return "file";
        }

        return normalized;
    }
}
