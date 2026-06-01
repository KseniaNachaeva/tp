package green.mool.ghost_chat.messaging.repository;

import green.mool.ghost_chat.messaging.entity.Room;
import green.mool.ghost_chat.messaging.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    @Query("""
            select r from Room r
            where r.type = :type
              and exists (
                    select 1 from RoomMember rm1
                    where rm1.room.id = r.id and rm1.id.username = :firstUsername
              )
              and exists (
                    select 1 from RoomMember rm2
                    where rm2.room.id = r.id and rm2.id.username = :secondUsername
              )
              and (
                    select count(rm3) from RoomMember rm3
                    where rm3.room.id = r.id
              ) = 2
            """)
    Optional<Room> findDirectRoom(
            @Param("firstUsername") String firstUsername,
            @Param("secondUsername") String secondUsername,
            @Param("type") RoomType type
    );

    @Query("""
            select distinct r from Room r
            join fetch r.members members
            where exists (
                select 1 from RoomMember rm
                where rm.room.id = r.id and rm.id.username = :username
            )
            order by r.createdAt desc
            """)
    List<Room> findAllByUsername(@Param("username") String username);
}
