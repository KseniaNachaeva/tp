package green.mool.ghost_chat.messaging.repository;

import green.mool.ghost_chat.messaging.entity.Message;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query("""
            select m from Message m
            where m.room.id = :roomId
              and (:before is null or m.sentAt < :before)
            order by m.sentAt desc
            """)
    List<Message> findHistory(
            @Param("roomId") Long roomId,
            @Param("before") Instant before,
            Pageable pageable
    );
}
