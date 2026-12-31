package br.com.academia.backend.service.chat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import br.com.academia.backend.service.auth.AuthTokenService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class ChatTickets {

	static final Duration VALIDITY = Duration.ofSeconds(30);

	private final Map<String, Ticket> tickets = new ConcurrentHashMap<>();

	private final Clock clock;

	@Autowired
	public ChatTickets() {
		this(Clock.systemUTC());
	}

	ChatTickets(Clock clock) {
		this.clock = clock;
	}

	public String issue(ChatChannel channel) {
		Instant now = clock.instant();
		tickets.values().removeIf(ticket -> !ticket.expiresAt().isAfter(now));
		String value = AuthTokenService.generate();
		tickets.put(value, new Ticket(channel, now.plus(VALIDITY)));

		return value;
	}

	public Optional<ChatChannel> consume(String value) {
		return Optional.ofNullable(value)
				.map(tickets::remove)
				.filter(ticket -> ticket.expiresAt().isAfter(clock.instant()))
				.map(Ticket::channel);
	}

	private record Ticket(ChatChannel channel, Instant expiresAt) {
	}
}
