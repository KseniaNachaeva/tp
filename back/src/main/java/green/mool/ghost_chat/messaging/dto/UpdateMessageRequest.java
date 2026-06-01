package green.mool.ghost_chat.messaging.dto;

import jakarta.validation.constraints.NotBlank;

public class UpdateMessageRequest {

    @NotBlank(message = "Message content is required")
    private String content;

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}
