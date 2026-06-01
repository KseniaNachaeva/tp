package green.mool.ghost_chat.identity.service;

import green.mool.ghost_chat.identity.dto.LoginRequest;
import green.mool.ghost_chat.identity.dto.LoginResponse;
import green.mool.ghost_chat.identity.dto.UserProfileResponse;
import green.mool.ghost_chat.identity.entity.User;
import green.mool.ghost_chat.identity.exception.InvalidCredentialsException;
import green.mool.ghost_chat.redis.RedisService;
import green.mool.ghost_chat.security.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.naming.directory.Attributes;

@Service
public class AuthService {

    @Autowired private LdapService ldapService;
    @Autowired private UserService userService;
    @Autowired private JwtService jwtService;
    @Autowired private RedisService redisService;

    public LoginResponse login(LoginRequest request) {

        Attributes attrs = ldapService.authenticateAndGetUser(
                request.getUsername(),
                request.getPassword()
        );

        if (attrs == null) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        User user = userService.getOrCreate(request.getUsername(), attrs);

        redisService.setOnline(request.getUsername());

        String token = jwtService.generateToken(request.getUsername());

        return new LoginResponse(token);
    }

    public void logout(String token) {
        redisService.blacklistToken(token, jwtService.getRemainingTtl(token));
    }

    public UserProfileResponse getCurrentUserProfile(String username) {
        return toProfile(userService.requireExisting(username));
    }

    private UserProfileResponse toProfile(User user) {
        UserProfileResponse response = new UserProfileResponse();
        response.setUsername(user.getUsername());
        response.setDisplayName(user.getDisplayName());
        response.setAvatarKey(user.getAvatarKey());
        response.setStatus(user.getStatus());
        response.setLastSeenAt(user.getLastSeenAt());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }
}
