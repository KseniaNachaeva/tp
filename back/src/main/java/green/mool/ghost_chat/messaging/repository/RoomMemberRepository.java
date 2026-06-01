package green.mool.ghost_chat.messaging.repository;

import green.mool.ghost_chat.messaging.entity.RoomMember;
import green.mool.ghost_chat.messaging.entity.RoomMemberId;
import green.mool.ghost_chat.messaging.entity.RoomRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RoomMemberRepository extends JpaRepository<RoomMember, RoomMemberId> {

    @Query("""
            select case when count(rm) > 0 then true else false end
            from RoomMember rm
            where rm.room.id = :roomId and rm.id.username = :username
            """)
    boolean existsByRoomIdAndUsername(@Param("roomId") Long roomId, @Param("username") String username);

    @Query("""
            select rm from RoomMember rm
            where rm.room.id = :roomId and rm.id.username = :username
            """)
    Optional<RoomMember> findByRoomIdAndUsername(@Param("roomId") Long roomId, @Param("username") String username);

    @Query("""
            select rm from RoomMember rm
            where rm.room.id = :roomId
            order by rm.joinedAt asc
            """)
    List<RoomMember> findAllByRoomId(@Param("roomId") Long roomId);

    @Query("""
            select case when count(rm) > 0 then true else false end
            from RoomMember rm
            where rm.room.id = :roomId and rm.id.username = :username and rm.role = :role
            """)
    boolean existsByRoomIdAndUsernameAndRole(
            @Param("roomId") Long roomId,
            @Param("username") String username,
            @Param("role") RoomRole role
    );
}
