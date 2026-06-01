package green.mool.ghost_chat.storage.repository;

import green.mool.ghost_chat.storage.entity.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {

    List<Attachment> findByMessageIdOrderByUploadedAtAsc(Long messageId);
}
