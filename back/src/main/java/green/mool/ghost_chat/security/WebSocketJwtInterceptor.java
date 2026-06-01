package green.mool.ghost_chat.security;

import green.mool.ghost_chat.redis.RedisService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class WebSocketJwtInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final RedisService redisService;

    public WebSocketJwtInterceptor(JwtService jwtService, RedisService redisService) {
        this.jwtService = jwtService;
        this.redisService = redisService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String token = extractToken(accessor);

            if (redisService.isBlacklisted(token)) {
                throw new BadCredentialsException("JWT token is blacklisted");
            }

            String username = jwtService.extractUsername(token);
            accessor.setUser(new UsernamePasswordAuthenticationToken(username, null, List.of()));
        }

        return message;
    }

    private String extractToken(StompHeaderAccessor accessor) {
        String header = accessor.getFirstNativeHeader("Authorization");

        if (header == null || header.isBlank()) {
            header = accessor.getFirstNativeHeader("token");
        }

        if (header == null || header.isBlank()) {
            throw new BadCredentialsException("JWT token is required");
        }

        return header.startsWith("Bearer ") ? header.substring(7) : header;
    }
}
