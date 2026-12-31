package br.com.academia.backend.service.chat;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import br.com.academia.backend.repository.StudentRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class ChatSocketHandler extends TextWebSocketHandler {

	static final String CHANNEL = "chatChannel";

	private static final String LAST_TYPING = "chatLastTyping";

	private static final String TYPING = "typing";

	private static final long TYPING_INTERVAL_MILLIS = 1_000;

	private static final Logger LOG = LoggerFactory.getLogger(ChatSocketHandler.class);

	private static final int SEND_TIMEOUT_MILLIS = 5_000;

	private static final int BUFFER_BYTES = 64 * 1024;

	private final Map<ChatChannel, Map<String, WebSocketSession>> sessions = new ConcurrentHashMap<>();

	private final StudentRepository students;

	public ChatSocketHandler(StudentRepository students) {
		this.students = students;
	}

	@Override
	public void afterConnectionEstablished(WebSocketSession session) {
		ChatChannel channel = channel(session);
		boolean wasOnline = isOnline(channel);
		sessions.compute(channel, (key, open) -> {
			Map<String, WebSocketSession> current = open == null ? new ConcurrentHashMap<>() : open;
			current.put(session.getId(), new ConcurrentWebSocketSessionDecorator(session, SEND_TIMEOUT_MILLIS, BUFFER_BYTES));

			return current;
		});
		if (!wasOnline) {
			announce(channel);
		}
	}

	@Override
	public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
		ChatChannel channel = channel(session);
		sessions.computeIfPresent(channel, (key, open) -> {
			open.remove(session.getId());

			return open.isEmpty() ? null : open;
		});
		if (!isOnline(channel)) {
			announce(channel);
		}
	}

	@Override
	protected void handleTextMessage(WebSocketSession session, TextMessage message) {
		String text = message.getPayload();
		if (!text.startsWith(TYPING) || !canType(session)) {
			return;
		}

		ChatChannel channel = channel(session);
		if (!channel.isStaff()) {
			send(ChatChannel.staff(channel.companyId()), typing(channel.studentId()));
			return;
		}
		String id = text.substring(TYPING.length());
		if (id.matches(":\\d{1,18}")) {
			Long studentId = Long.valueOf(id.substring(1));
			if (students.findByIdAndCompanyId(studentId, channel.companyId()).isPresent()) {
				send(ChatChannel.student(channel.companyId(), studentId), typing(studentId));
			}
		}
	}

	boolean isOnline(ChatChannel channel) {
		return sessions.containsKey(channel);
	}

	List<Long> onlineStudents(Long companyId) {
		return sessions.keySet().stream()
				.filter(channel -> channel.companyId().equals(companyId))
				.map(ChatChannel::studentId)
				.filter(Objects::nonNull)
				.toList();
	}

	void send(ChatChannel channel, String text) {
		for (WebSocketSession session : Set.copyOf(sessions.getOrDefault(channel, Map.of()).values())) {
			try {
				session.sendMessage(new TextMessage(text));
			}
			catch (IOException | RuntimeException exception) {
				LOG.debug("Conexão de chat encerrada durante o envio", exception);
			}
		}
	}

	private void announce(ChatChannel channel) {
		String event = "{\"type\":\"presence\",\"studentId\":" + channel.studentId() + ",\"online\":" + isOnline(channel) + "}";
		if (!channel.isStaff()) {
			send(ChatChannel.staff(channel.companyId()), event);
			return;
		}
		onlineStudents(channel.companyId()).forEach(studentId -> send(ChatChannel.student(channel.companyId(), studentId), event));
	}

	private static String typing(Long studentId) {
		return "{\"type\":\"typing\",\"studentId\":" + studentId + "}";
	}

	private static boolean canType(WebSocketSession session) {
		long now = System.currentTimeMillis();
		Object last = session.getAttributes().get(LAST_TYPING);
		if (last instanceof Long time && now - time < TYPING_INTERVAL_MILLIS) {
			return false;
		}
		session.getAttributes().put(LAST_TYPING, now);

		return true;
	}

	private static ChatChannel channel(WebSocketSession session) {
		return (ChatChannel) session.getAttributes().get(CHANNEL);
	}
}
