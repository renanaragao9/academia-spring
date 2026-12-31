package br.com.academia.backend.service.user;

import br.com.academia.backend.mail.EmailContent;
import br.com.academia.backend.mail.MailService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class UserWelcomeMailer {

	private static final Logger LOG = LoggerFactory.getLogger(UserWelcomeMailer.class);

	private final MailService mailService;

	public UserWelcomeMailer(MailService mailService) {
		this.mailService = mailService;
	}

	@Async
	@TransactionalEventListener(fallbackExecution = true)
	public void send(UserRegistered user) {
		try {
			if (user.companyName() == null) {
				mailService.send(user.email(), content(user));
			}
			else {
				mailService.send(user.email(), content(user), user.companyName());
			}
		}
		catch (RuntimeException exception) {
			LOG.warn("Não foi possível enviar o e-mail de boas-vindas do usuário {}", user.id(), exception);
		}
	}

	static EmailContent content(UserRegistered user) {
		String firstName = user.name().trim().split("\\s+")[0];

		return EmailContent.of("Boas-vindas, " + firstName + "!",
				"Seu acesso ao sistema foi criado. É muito bom ter você na equipe.",
				"Guarde seus dados de acesso:")
				.withDetails(
						new EmailContent.Detail("E-mail", user.email()),
						new EmailContent.Detail("Senha", user.password()))
				.withNote("Por segurança, troque essa senha em Meu perfil no primeiro acesso e não a compartilhe com ninguém.");
	}
}
