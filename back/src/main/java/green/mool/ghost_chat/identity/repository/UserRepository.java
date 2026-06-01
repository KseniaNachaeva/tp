package green.mool.ghost_chat.identity.repository;

import green.mool.ghost_chat.identity.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, String> {
}