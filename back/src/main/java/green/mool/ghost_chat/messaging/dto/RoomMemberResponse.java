package green.mool.ghost_chat.messaging.dto;

import green.mool.ghost_chat.messaging.entity.RoomRole;

import java.time.Instant;

public class RoomMemberResponse {

    private String username;
    private RoomRole role;
    private Instant joinedAt;

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public RoomRole getRole() {
        return role;
    }

    public void setRole(RoomRole role) {
        this.role = role;
    }

    public Instant getJoinedAt() {
        return joinedAt;
    }

    public void setJoinedAt(Instant joinedAt) {
        this.joinedAt = joinedAt;
    }
}
