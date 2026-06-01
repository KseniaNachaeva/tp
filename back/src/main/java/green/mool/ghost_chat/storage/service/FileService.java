package green.mool.ghost_chat.storage.service;

import green.mool.ghost_chat.messaging.entity.Message;
import green.mool.ghost_chat.messaging.service.MessageService;
import green.mool.ghost_chat.common.ResourceNotFoundException;
import green.mool.ghost_chat.storage.dto.CreatePresignedUploadRequest;
import green.mool.ghost_chat.storage.dto.CreateAttachmentRequest;
import green.mool.ghost_chat.storage.dto.PresignedUrlResponse;
import green.mool.ghost_chat.storage.entity.Attachment;
import green.mool.ghost_chat.storage.repository.AttachmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class FileService {

    private final AttachmentRepository attachmentRepository;
    private final MessageService messageService;
    private final MinioFileService minioFileService;

    public FileService(
            AttachmentRepository attachmentRepository,
            MessageService messageService,
            MinioFileService minioFileService
    ) {
        this.attachmentRepository = attachmentRepository;
        this.messageService = messageService;
        this.minioFileService = minioFileService;
    }

    public PresignedUrlResponse createUploadUrl(
            String username,
            CreatePresignedUploadRequest request
    ) {
        return minioFileService.createUploadUrl(username, request);
    }

    @Transactional
    public Attachment createAttachment(
            String username,
            Long messageId,
            CreateAttachmentRequest request
    ) {
        Message message = messageService.getMessageForUser(username, messageId);

        Attachment attachment = new Attachment();
        attachment.setMessageId(message.getId());
        attachment.setUploader(username);
        attachment.setS3Key(request.getS3Key().trim());
        attachment.setFileName(request.getFileName().trim());
        attachment.setMimeType(request.getMimeType().trim());
        attachment.setFileSize(request.getFileSize());
        attachment.setUploadedAt(Instant.now());

        return attachmentRepository.save(attachment);
    }

    @Transactional(readOnly = true)
    public List<Attachment> getAttachments(String username, Long messageId) {
        messageService.getMessageForUser(username, messageId);
        return attachmentRepository.findByMessageIdOrderByUploadedAtAsc(messageId);
    }

    @Transactional(readOnly = true)
    public PresignedUrlResponse createDownloadUrl(String username, Long attachmentId) {
        Attachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found: " + attachmentId));

        messageService.getMessageForUser(username, attachment.getMessageId());
        return minioFileService.createDownloadUrl(attachment);
    }
}
