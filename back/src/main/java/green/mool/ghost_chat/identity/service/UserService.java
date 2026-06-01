package green.mool.ghost_chat.identity.service;

import green.mool.ghost_chat.common.ResourceNotFoundException;
import green.mool.ghost_chat.identity.entity.User;
import green.mool.ghost_chat.identity.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.naming.directory.Attributes;
import java.time.Instant;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User getOrCreate(String username, Attributes attrs) {

        return userRepository.findById(username)
                .map(this::markOnline)
                .orElseGet(() -> createUser(username, attrs));
    }

    public User requireExisting(String username) {
        return userRepository.findById(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
    }

    public User markOnline(User user) {
        user.setStatus("ONLINE");
        user.setLastSeenAt(Instant.now());
        return userRepository.save(user);
    }

    private User createUser(String username, Attributes attrs) {

        try {
            String displayName = getAttr(attrs, "displayName");

            User user = new User();
            user.setUsername(username);
            user.setDisplayName(displayName);
            user.setStatus("ONLINE");
            user.setLastSeenAt(Instant.now());
            user.setCreatedAt(Instant.now());

            return userRepository.save(user);

        } catch (Exception e) {
            throw new RuntimeException("AD parsing error", e);
        }
    }

    private String getAttr(Attributes attrs, String name) {
        try {
            if (attrs.get(name) != null) {
                return attrs.get(name).get().toString();
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }
}
