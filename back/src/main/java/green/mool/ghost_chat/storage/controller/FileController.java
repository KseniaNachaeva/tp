package green.mool.ghost_chat.storage.controller;

import green.mool.ghost_chat.security.CurrentUserService;
import green.mool.ghost_chat.storage.dto.CreatePresignedUploadRequest;
import green.mool.ghost_chat.storage.dto.PresignedUrlResponse;
import green.mool.ghost_chat.storage.service.FileService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
public class FileController {

    private final FileService fileService;
    private final CurrentUserService currentUserService;

    public FileController(FileService fileService, CurrentUserService currentUserService) {
        this.fileService = fileService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/api/files/presign-upload")
    public PresignedUrlResponse presignUpload(
            @Valid @RequestBody CreatePresignedUploadRequest request
    ) {
        return fileService.createUploadUrl(currentUserService.getCurrentUsername(), request);
    }

    @GetMapping("/api/attachments/{attachmentId}/download-url")
    public PresignedUrlResponse downloadUrl(@PathVariable Long attachmentId) {
        return fileService.createDownloadUrl(
                currentUserService.getCurrentUsername(),
                attachmentId
        );
    }
}
