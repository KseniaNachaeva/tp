package green.mool.ghost_chat.messaging.dto;

import green.mool.ghost_chat.messaging.entity.RoomType;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class RoomResponse {

    private Long id;
    private String name;
    private RoomType type;
    private String createdBy;
    private Instant createdAt;
    private List<RoomMemberResponse> members = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public RoomType getType() {
        return type;
    }

    public void setType(RoomType type) {
        this.type = type;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public List<RoomMemberResponse> getMembers() {
        return members;
    }

    public void setMembers(List<RoomMemberResponse> members) {
        this.members = members;
    }
}
