package green.mool.ghost_chat.messaging.dto;

public class RealtimeMessageEvent {

    private String type;
    private MessageResponse message;

    public RealtimeMessageEvent() {
    }

    public RealtimeMessageEvent(String type, MessageResponse message) {
        this.type = type;
        this.message = message;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public MessageResponse getMessage() {
        return message;
    }

    public void setMessage(MessageResponse message) {
        this.message = message;
    }
}
