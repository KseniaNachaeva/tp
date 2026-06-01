package green.mool.ghost_chat.storage.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateAttachmentRequest {

    @NotBlank(message = "s3Key is required")
    private String s3Key;

    @NotBlank(message = "fileName is required")
    private String fileName;

    @NotBlank(message = "mimeType is required")
    private String mimeType;

    @NotNull(message = "fileSize is required")
    @Min(value = 1, message = "fileSize must be positive")
    private Long fileSize;

    public String getS3Key() {
        return s3Key;
    }

    public void setS3Key(String s3Key) {
        this.s3Key = s3Key;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getMimeType() {
        return mimeType;
    }

    public void setMimeType(String mimeType) {
        this.mimeType = mimeType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }
}
