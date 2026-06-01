package green.mool.ghost_chat.messaging.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class RoomMemberId implements Serializable {

    @Column(name = "room_id")
    private Long roomId;

    @Column(name = "username")
    private String username;

    public RoomMemberId() {
    }

    public RoomMemberId(Long roomId, String username) {
        this.roomId = roomId;
        this.username = username;
    }

    public Long getRoomId() {
        return roomId;
    }

    public void setRoomId(Long roomId) {
        this.roomId = roomId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof RoomMemberId that)) {
            return false;
        }
        return Objects.equals(roomId, that.roomId) && Objects.equals(username, that.username);
    }

    @Override
    public int hashCode() {
        return Objects.hash(roomId, username);
    }
}
