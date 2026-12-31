package br.com.academia.backend.service.student;

import br.com.academia.backend.mail.EmailContent;
import br.com.academia.backend.mail.MailService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class StudentWelcomeMailer {

	private static final Logger LOG = LoggerFactory.getLogger(StudentWelcomeMailer.class);

	private final MailService mailService;

	public StudentWelcomeMailer(MailService mailService) {
		this.mailService = mailService;
	}

	@Async
	@TransactionalEventListener(fallbackExecution = true)
	public void send(StudentRegistered student) {
		try {
			if (student.companyName() == null) {
				mailService.send(student.email(), content(student));
			}
			else {
				mailService.send(student.email(), content(student), student.companyName());
			}
		}
		catch (RuntimeException exception) {
			LOG.warn("Não foi possível enviar o e-mail de boas-vindas do aluno {}", student.code(), exception);
		}
	}

	static EmailContent content(StudentRegistered student) {
		String firstName = student.name().trim().split("\\s+")[0];

		return EmailContent.of("Boas-vindas, " + firstName + "!",
				"Seu cadastro foi concluído. É muito bom ter você com a gente.",
				"Guarde seus dados de acesso:")
				.withDetails(
						new EmailContent.Detail("Código do aluno", student.code()),
						new EmailContent.Detail("E-mail", student.email()),
						new EmailContent.Detail("Senha temporária", student.temporaryPassword()))
				.withNote("Por segurança, troque essa senha assim que possível e não a compartilhe com ninguém.");
	}
}
