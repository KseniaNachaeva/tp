package green.mool.ghost_chat.messaging.service;

import green.mool.ghost_chat.common.ResourceNotFoundException;
import green.mool.ghost_chat.identity.service.UserService;
import green.mool.ghost_chat.messaging.entity.Room;
import green.mool.ghost_chat.messaging.entity.RoomMember;
import green.mool.ghost_chat.messaging.entity.RoomMemberId;
import green.mool.ghost_chat.messaging.entity.RoomRole;
import green.mool.ghost_chat.messaging.entity.RoomType;
import green.mool.ghost_chat.messaging.repository.RoomMemberRepository;
import green.mool.ghost_chat.messaging.repository.RoomRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final UserService userService;

    public RoomService(
            RoomRepository roomRepository,
            RoomMemberRepository roomMemberRepository,
            UserService userService
    ) {
        this.roomRepository = roomRepository;
        this.roomMemberRepository = roomMemberRepository;
        this.userService = userService;
    }

    @Transactional
    public Room createDirectRoom(String currentUsername, String secondUsername) {
        if (currentUsername.equals(secondUsername)) {
            throw new IllegalArgumentException("Direct room requires another user");
        }

        userService.requireExisting(currentUsername);
        userService.requireExisting(secondUsername);

        return roomRepository.findDirectRoom(currentUsername, secondUsername, RoomType.DIRECT)
                .orElseGet(() -> saveRoomWithMembers(
                        null,
                        RoomType.DIRECT,
                        currentUsername,
                        Set.of(currentUsername, secondUsername)
                ));
    }

    @Transactional
    public Room createGroupRoom(String currentUsername, String name, Set<String> usernames) {
        userService.requireExisting(currentUsername);

        Set<String> members = new LinkedHashSet<>();
        members.add(currentUsername);

        if (usernames != null) {
            usernames.stream()
                    .map(String::trim)
                    .filter(v -> !v.isBlank())
                    .forEach(members::add);
        }

        if (members.size() < 2) {
            throw new IllegalArgumentException("Group room must contain at least two users");
        }

        members.forEach(userService::requireExisting);

        return saveRoomWithMembers(name, RoomType.GROUP, currentUsername, members);
    }

    @Transactional(readOnly = true)
    public List<Room> getRoomsForUser(String username) {
        return roomRepository.findAllByUsername(username);
    }

    @Transactional(readOnly = true)
    public Room getRoomForUser(String username, Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + roomId));

        ensureMembership(username, roomId);
        room.getMembers().size();
        return room;
    }

    @Transactional
    public Room addMember(String currentUsername, Long roomId, String usernameToAdd) {
        Room room = getRoomForUser(currentUsername, roomId);
        ensureGroupRoom(room);
        ensureAdmin(currentUsername, roomId);
        userService.requireExisting(usernameToAdd);

        if (roomMemberRepository.existsByRoomIdAndUsername(roomId, usernameToAdd)) {
            return room;
        }

        RoomMember member = new RoomMember();
        member.setId(new RoomMemberId(roomId, usernameToAdd));
        member.setRoom(room);
        member.setJoinedAt(Instant.now());
        member.setRole(RoomRole.MEMBER);
        roomMemberRepository.save(member);

        room.getMembers().add(member);
        return room;
    }

    @Transactional
    public void removeMember(String currentUsername, Long roomId, String usernameToRemove) {
        Room room = getRoomForUser(currentUsername, roomId);
        ensureGroupRoom(room);
        ensureAdmin(currentUsername, roomId);

        if (currentUsername.equals(usernameToRemove)) {
            throw new IllegalArgumentException("Admin cannot remove self from room");
        }

        RoomMember member = roomMemberRepository.findByRoomIdAndUsername(roomId, usernameToRemove)
                .orElseThrow(() -> new ResourceNotFoundException("Room member not found: " + usernameToRemove));

        roomMemberRepository.delete(member);
    }

    @Transactional(readOnly = true)
    public void ensureMembership(String username, Long roomId) {
        if (!roomMemberRepository.existsByRoomIdAndUsername(roomId, username)) {
            throw new AccessDeniedException("You are not a member of this room");
        }
    }

    private Room saveRoomWithMembers(
            String name,
            RoomType type,
            String createdBy,
            Set<String> usernames
    ) {
        Room room = new Room();
        room.setName(name);
        room.setType(type);
        room.setCreatedBy(createdBy);
        room.setCreatedAt(Instant.now());
        room = roomRepository.save(room);

        for (String username : usernames) {
            RoomMember member = new RoomMember();
            member.setId(new RoomMemberId(room.getId(), username));
            member.setRoom(room);
            member.setJoinedAt(Instant.now());
            member.setRole(username.equals(createdBy) && type == RoomType.GROUP
                    ? RoomRole.ADMIN
                    : RoomRole.MEMBER);
            roomMemberRepository.save(member);
            room.getMembers().add(member);
        }

        return room;
    }

    private void ensureGroupRoom(Room room) {
        if (room.getType() != RoomType.GROUP) {
            throw new IllegalArgumentException("Members can only be changed for group rooms");
        }
    }

    private void ensureAdmin(String username, Long roomId) {
        if (!roomMemberRepository.existsByRoomIdAndUsernameAndRole(roomId, username, RoomRole.ADMIN)) {
            throw new AccessDeniedException("Only room admin can manage members");
        }
    }
}
