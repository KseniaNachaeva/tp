package green.mool.ghost_chat.storage.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreatePresignedUploadRequest {

    @NotBlank(message = "fileName is required")
    private String fileName;

    @NotBlank(message = "mimeType is required")
    private String mimeType;

    @NotNull(message = "fileSize is required")
    @Min(value = 1, message = "fileSize must be positive")
    private Long fileSize;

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
