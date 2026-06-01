package green.mool.ghost_chat.messaging.service;

import green.mool.ghost_chat.messaging.dto.MessageResponse;
import green.mool.ghost_chat.messaging.dto.RealtimeMessageEvent;
import green.mool.ghost_chat.messaging.entity.Message;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class MessageRealtimeService {

    private final SimpMessagingTemplate messagingTemplate;

    public MessageRealtimeService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publishCreated(Message message) {
        publish("MESSAGE_CREATED", message);
    }

    public void publishUpdated(Message message) {
        publish("MESSAGE_UPDATED", message);
    }

    private void publish(String type, Message message) {
        Long roomId = message.getRoom().getId();
        messagingTemplate.convertAndSend(
                "/topic/rooms/" + roomId + "/messages",
                new RealtimeMessageEvent(type, toResponse(message))
        );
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
