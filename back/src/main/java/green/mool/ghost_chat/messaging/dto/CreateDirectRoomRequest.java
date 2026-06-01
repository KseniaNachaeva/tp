package green.mool.ghost_chat.messaging.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateDirectRoomRequest {

    @NotBlank(message = "Second username is required")
    private String username;

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }
}
