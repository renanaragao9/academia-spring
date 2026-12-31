package br.com.academia.backend.service.chat;

import java.util.Map;

import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

@Configuration
@EnableWebSocket
public class ChatSocketConfig implements WebSocketConfigurer {

	private final ChatSocketHandler handler;

	private final ChatTickets tickets;

	public ChatSocketConfig(ChatSocketHandler handler, ChatTickets tickets) {
		this.handler = handler;
		this.tickets = tickets;
	}

	@Override
	public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
		registry.addHandler(handler, "/ws/chat")
				.addInterceptors(new TicketInterceptor(tickets))
				.setAllowedOriginPatterns("*");
	}

	private record TicketInterceptor(ChatTickets tickets) implements HandshakeInterceptor {

		@Override
		public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler handler, Map<String, Object> attributes) {
			String ticket = UriComponentsBuilder.fromUri(request.getURI()).build().getQueryParams().getFirst("ticket");

			return tickets.consume(ticket).map(channel -> {
				attributes.put(ChatSocketHandler.CHANNEL, channel);

				return true;
			}).orElseGet(() -> {
				response.setStatusCode(HttpStatus.UNAUTHORIZED);

				return false;
			});
		}

		@Override
		public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler handler, Exception exception) {
		}
	}
}
