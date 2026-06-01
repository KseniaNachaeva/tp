package green.mool.ghost_chat.messaging.service;

import green.mool.ghost_chat.common.ResourceNotFoundException;
import green.mool.ghost_chat.messaging.entity.Message;
import green.mool.ghost_chat.messaging.entity.MessageStatus;
import green.mool.ghost_chat.messaging.entity.Room;
import green.mool.ghost_chat.messaging.repository.MessageRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final RoomService roomService;
    private final MessageRealtimeService messageRealtimeService;

    public MessageService(
            MessageRepository messageRepository,
            RoomService roomService,
            MessageRealtimeService messageRealtimeService
    ) {
        this.messageRepository = messageRepository;
        this.roomService = roomService;
        this.messageRealtimeService = messageRealtimeService;
    }

    @Transactional(readOnly = true)
    public List<Message> getHistory(String username, Long roomId, Instant before, Integer limit) {
        roomService.ensureMembership(username, roomId);

        int pageSize = limit == null ? 50 : Math.min(Math.max(limit, 1), 100);
        return messageRepository.findHistory(roomId, before, PageRequest.of(0, pageSize));
    }

    @Transactional
    public Message sendMessage(String username, Long roomId, String content) {
        Room room = roomService.getRoomForUser(username, roomId);

        Message message = new Message();
        message.setRoom(room);
        message.setSenderUsername(username);
        message.setContent(content.trim());
        message.setStatus(MessageStatus.SENT);
        message.setSentAt(Instant.now());

        Message saved = messageRepository.save(message);
        messageRealtimeService.publishCreated(saved);
        return saved;
    }

    @Transactional
    public Message editMessage(String username, Long messageId, String content) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found: " + messageId));

        roomService.ensureMembership(username, message.getRoom().getId());

        if (!username.equals(message.getSenderUsername())) {
            throw new AccessDeniedException("Only sender can edit message");
        }

        message.setContent(content.trim());
        message.setEditedAt(Instant.now());
        Message saved = messageRepository.save(message);
        messageRealtimeService.publishUpdated(saved);
        return saved;
    }

    @Transactional(readOnly = true)
    public Message getMessageForUser(String username, Long messageId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found: " + messageId));

        roomService.ensureMembership(username, message.getRoom().getId());
        return message;
    }
}
