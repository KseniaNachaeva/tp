package green.mool.ghost_chat.messaging.controller;

import green.mool.ghost_chat.messaging.dto.MessageResponse;
import green.mool.ghost_chat.messaging.dto.SendMessageRequest;
import green.mool.ghost_chat.messaging.dto.UpdateMessageRequest;
import green.mool.ghost_chat.messaging.entity.Message;
import green.mool.ghost_chat.messaging.service.MessageService;
import green.mool.ghost_chat.security.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
public class MessageController {

    private final MessageService messageService;
    private final CurrentUserService currentUserService;

    public MessageController(MessageService messageService, CurrentUserService currentUserService) {
        this.messageService = messageService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/api/rooms/{roomId}/messages")
    public List<MessageResponse> getHistory(
            @PathVariable Long roomId,
            @RequestParam(required = false) Instant before,
            @RequestParam(required = false) Integer limit
    ) {
        return messageService.getHistory(currentUserService.getCurrentUsername(), roomId, before, limit)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping("/api/rooms/{roomId}/messages")
    public MessageResponse sendMessage(
            @PathVariable Long roomId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        return toResponse(messageService.sendMessage(
                currentUserService.getCurrentUsername(),
                roomId,
                request.getContent()
        ));
    }

    @PatchMapping("/api/messages/{messageId}")
    public MessageResponse editMessage(
            @PathVariable Long messageId,
            @Valid @RequestBody UpdateMessageRequest request
    ) {
        return toResponse(messageService.editMessage(
                currentUserService.getCurrentUsername(),
                messageId,
                request.getContent()
        ));
    }

    private MessageResponse toResponse(Message message) {
        MessageResponse response = new MessageResponse();
        response.setId(message.getId());
        response.setRoomId(message.getRoom().getId());
        response.setSenderUsername(message.getSenderUsername());
        response.setContent(message.getContent());
        response.setStatus(message.getStatus());
        response.setSentAt(message.getSentAt());
        response.setEditedAt(message.getEditedAt());
        return response;
    }
}
