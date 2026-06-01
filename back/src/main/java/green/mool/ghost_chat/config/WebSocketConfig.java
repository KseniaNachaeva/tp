package green.mool.ghost_chat.config;

import green.mool.ghost_chat.security.WebSocketJwtInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final WebSocketBrokerConfig brokerConfig;
    private final WebSocketJwtInterceptor jwtInterceptor;

    public WebSocketConfig(
            WebSocketBrokerConfig brokerConfig,
            WebSocketJwtInterceptor jwtInterceptor
    ) {
        this.brokerConfig = brokerConfig;
        this.jwtInterceptor = jwtInterceptor;
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.setApplicationDestinationPrefixes("/app");
        registry.enableStompBrokerRelay("/topic", "/queue")
                .setRelayHost(brokerConfig.getHost())
                .setRelayPort(brokerConfig.getPort())
                .setClientLogin(brokerConfig.getClientLogin())
                .setClientPasscode(brokerConfig.getClientPasscode())
                .setSystemLogin(brokerConfig.getSystemLogin())
                .setSystemPasscode(brokerConfig.getSystemPasscode());
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(jwtInterceptor);
    }
}
