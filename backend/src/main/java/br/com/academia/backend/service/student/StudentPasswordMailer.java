package br.com.academia.backend.service.student;

import br.com.academia.backend.entity.Student;
import br.com.academia.backend.mail.EmailContent;
import br.com.academia.backend.mail.MailService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class StudentPasswordMailer {

	private final MailService mailService;

	private final String loginUrl;

	public StudentPasswordMailer(MailService mailService, @Value("${app.site-url}") String siteUrl) {
		this.mailService = mailService;
		this.loginUrl = StudentWelcomeMailer.loginUrl(siteUrl);
	}

	public void send(Student student, String temporaryPassword) {
		EmailContent content = content(student.getName(), student.getEmail(), temporaryPassword, loginUrl);
		if (student.getCompany() == null) {
			mailService.send(student.getEmail(), content);
		}
		else {
			mailService.send(student.getEmail(), content, student.getCompany().getName());
		}
	}

	static EmailContent content(String name, String email, String temporaryPassword, String loginUrl) {
		String firstName = name.trim().split("\\s+")[0];

		return EmailContent.of("Sua senha foi redefinida",
				"Olá, " + firstName + "! A academia criou uma senha temporária para você entrar no app do aluno. A senha anterior não vale mais.",
				"Use estes dados para entrar:")
				.withDetails(
						new EmailContent.Detail("E-mail", email),
						new EmailContent.Detail("Senha temporária", temporaryPassword))
				.withAction("Entrar no app do aluno", loginUrl)
				.withNote("Por segurança, troque essa senha em Perfil assim que possível e não a compartilhe com ninguém. Se você não pediu a troca, fale com a recepção.");
	}
}
