package green.mool.ghost_chat.messaging.controller;

import green.mool.ghost_chat.messaging.dto.AddRoomMemberRequest;
import green.mool.ghost_chat.messaging.dto.CreateDirectRoomRequest;
import green.mool.ghost_chat.messaging.dto.CreateGroupRoomRequest;
import green.mool.ghost_chat.messaging.dto.RoomMemberResponse;
import green.mool.ghost_chat.messaging.dto.RoomResponse;
import green.mool.ghost_chat.messaging.entity.Room;
import green.mool.ghost_chat.messaging.entity.RoomMember;
import green.mool.ghost_chat.messaging.service.RoomService;
import green.mool.ghost_chat.security.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;
    private final CurrentUserService currentUserService;

    public RoomController(RoomService roomService, CurrentUserService currentUserService) {
        this.roomService = roomService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/direct")
    public RoomResponse createDirectRoom(@Valid @RequestBody CreateDirectRoomRequest request) {
        return toResponse(roomService.createDirectRoom(
                currentUserService.getCurrentUsername(),
                request.getUsername().trim()
        ));
    }

    @PostMapping("/group")
    public RoomResponse createGroupRoom(@Valid @RequestBody CreateGroupRoomRequest request) {
        return toResponse(roomService.createGroupRoom(
                currentUserService.getCurrentUsername(),
                request.getName().trim(),
                request.getUsernames()
        ));
    }

    @GetMapping("/my")
    public List<RoomResponse> myRooms() {
        return roomService.getRoomsForUser(currentUserService.getCurrentUsername())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{roomId}")
    public RoomResponse getRoom(@PathVariable Long roomId) {
        return toResponse(roomService.getRoomForUser(currentUserService.getCurrentUsername(), roomId));
    }

    @PostMapping("/{roomId}/members")
    public RoomResponse addMember(
            @PathVariable Long roomId,
            @Valid @RequestBody AddRoomMemberRequest request
    ) {
        return toResponse(roomService.addMember(
                currentUserService.getCurrentUsername(),
                roomId,
                request.getUsername().trim()
        ));
    }

    @DeleteMapping("/{roomId}/members/{username}")
    public void removeMember(@PathVariable Long roomId, @PathVariable String username) {
        roomService.removeMember(currentUserService.getCurrentUsername(), roomId, username);
    }

    private RoomResponse toResponse(Room room) {
        RoomResponse response = new RoomResponse();
        response.setId(room.getId());
        response.setName(room.getName());
        response.setType(room.getType());
        response.setCreatedBy(room.getCreatedBy());
        response.setCreatedAt(room.getCreatedAt());
        response.setMembers(room.getMembers()
                .stream()
                .sorted(Comparator.comparing(member -> member.getId().getUsername()))
                .map(this::toMemberResponse)
                .toList());
        return response;
    }

    private RoomMemberResponse toMemberResponse(RoomMember member) {
        RoomMemberResponse response = new RoomMemberResponse();
        response.setUsername(member.getId().getUsername());
        response.setRole(member.getRole());
        response.setJoinedAt(member.getJoinedAt());
        return response;
    }
}
