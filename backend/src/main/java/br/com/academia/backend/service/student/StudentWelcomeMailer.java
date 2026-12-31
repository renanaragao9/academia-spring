package br.com.academia.backend.service.student;

import br.com.academia.backend.mail.EmailContent;
import br.com.academia.backend.mail.MailService;
import br.com.academia.backend.mail.MailValues;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class StudentWelcomeMailer {

	private static final Logger LOG = LoggerFactory.getLogger(StudentWelcomeMailer.class);

	private final MailService mailService;

	private final String loginUrl;

	public StudentWelcomeMailer(MailService mailService, @Value("${app.site-url}") String siteUrl) {
		this.mailService = mailService;
		this.loginUrl = loginUrl(siteUrl);
	}

	@Async
	@TransactionalEventListener(fallbackExecution = true)
	public void send(StudentRegistered student) {
		try {
			if (student.companyName() == null) {
				mailService.send(student.email(), content(student, loginUrl));
			}
			else {
				mailService.send(student.email(), content(student, loginUrl), student.companyName());
			}
		}
		catch (RuntimeException exception) {
			LOG.warn("Não foi possível enviar o e-mail de boas-vindas do aluno {}", student.code(), exception);
		}
	}

	static String loginUrl(String siteUrl) {
		String site = MailValues.clean(siteUrl).replaceAll("/+$", "");

		return site.isEmpty() ? null : site + "/aluno/entrar";
	}

	static EmailContent content(StudentRegistered student, String loginUrl) {
		String firstName = student.name().trim().split("\\s+")[0];

		return EmailContent.of("Boas-vindas, " + firstName + "!",
				"Seu cadastro foi concluído. É muito bom ter você com a gente.",
				"Guarde seus dados de acesso:")
				.withDetails(
						new EmailContent.Detail("Código do aluno", student.code()),
						new EmailContent.Detail("E-mail", student.email()),
						new EmailContent.Detail("Senha temporária", student.temporaryPassword()))
				.withAction("Entrar no app do aluno", loginUrl)
				.withNote("Por segurança, troque essa senha em Perfil assim que possível e não a compartilhe com ninguém.");
	}
}
