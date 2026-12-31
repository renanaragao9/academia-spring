package br.com.academia.backend.service.chat;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;

import org.junit.jupiter.api.Test;

class ChatTicketsTest {

	private final Instant start = Instant.parse("2026-12-31T12:00:00Z");

	private final Clock clock = mock(Clock.class);

	private final ChatTickets tickets = new ChatTickets(clock);

	@Test
	void worksOnlyOnce() {
		when(clock.instant()).thenReturn(start);
		String ticket = tickets.issue(ChatChannel.student(1L, 5L));

		assertThat(tickets.consume(ticket)).contains(ChatChannel.student(1L, 5L));
		assertThat(tickets.consume(ticket)).isEmpty();
		assertThat(tickets.consume(null)).isEmpty();
	}

	@Test
	void expires() {
		when(clock.instant()).thenReturn(start);
		String ticket = tickets.issue(ChatChannel.staff(1L));
		when(clock.instant()).thenReturn(start.plus(ChatTickets.VALIDITY));

		assertThat(tickets.consume(ticket)).isEmpty();
	}
}
