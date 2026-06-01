package green.mool.ghost_chat.redis;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.concurrent.TimeUnit;

@Service
public class RedisService {

    @Autowired private StringRedisTemplate redis;

    public void setOnline(String username) {
        redis.opsForValue().set(
                "presence:" + username,
                "1",
                60,
                TimeUnit.SECONDS
        );
    }

    public boolean isBlacklisted(String token) {
        return Boolean.TRUE.equals(
                redis.hasKey("blacklist:" + token)
        );
    }

    public void blacklistToken(String token, Duration ttl) {
        if (ttl == null || ttl.isZero() || ttl.isNegative()) {
            return;
        }

        redis.opsForValue().set(
                "blacklist:" + token,
                "1",
                ttl.toMillis(),
                TimeUnit.MILLISECONDS
        );
    }
}