package green.mool.ghost_chat.storage.controller;

import green.mool.ghost_chat.security.CurrentUserService;
import green.mool.ghost_chat.storage.dto.AttachmentResponse;
import green.mool.ghost_chat.storage.dto.CreateAttachmentRequest;
import green.mool.ghost_chat.storage.entity.Attachment;
import green.mool.ghost_chat.storage.service.FileService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages/{messageId}/attachments")
public class AttachmentController {

    private final FileService fileService;
    private final CurrentUserService currentUserService;

    public AttachmentController(FileService fileService, CurrentUserService currentUserService) {
        this.fileService = fileService;
        this.currentUserService = currentUserService;
    }

    @PostMapping
    public AttachmentResponse createAttachment(
            @PathVariable Long messageId,
            @Valid @RequestBody CreateAttachmentRequest request
    ) {
        return toResponse(fileService.createAttachment(
                currentUserService.getCurrentUsername(),
                messageId,
                request
        ));
    }

    @GetMapping
    public List<AttachmentResponse> getAttachments(@PathVariable Long messageId) {
        return fileService.getAttachments(currentUserService.getCurrentUsername(), messageId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private AttachmentResponse toResponse(Attachment attachment) {
        AttachmentResponse response = new AttachmentResponse();
        response.setId(attachment.getId());
        response.setMessageId(attachment.getMessageId());
        response.setUploader(attachment.getUploader());
        response.setS3Key(attachment.getS3Key());
        response.setFileName(attachment.getFileName());
        response.setMimeType(attachment.getMimeType());
        response.setFileSize(attachment.getFileSize());
        response.setUploadedAt(attachment.getUploadedAt());
        return response;
    }
}
