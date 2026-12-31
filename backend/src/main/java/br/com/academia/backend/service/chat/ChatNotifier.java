package br.com.academia.backend.service.chat;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ChatNotifier {

	private final ChatSocketHandler sockets;

	public ChatNotifier(ChatSocketHandler sockets) {
		this.sockets = sockets;
	}

	@Async
	@TransactionalEventListener(fallbackExecution = true)
	public void notify(ChatEvent event) {
		sockets.send(ChatChannel.staff(event.companyId()), event.json());
		sockets.send(ChatChannel.student(event.companyId(), event.studentId()), event.json());
	}
}
