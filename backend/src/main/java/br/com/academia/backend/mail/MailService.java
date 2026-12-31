package br.com.academia.backend.mail;

import java.io.UnsupportedEncodingException;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailPreparationException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class MailService {

	private final JavaMailSender mailSender;

	private final EmailTemplate emailTemplate;

	private final String fromAddress;

	private final String fromName;

	private final String adminAddress;

	public MailService(
			JavaMailSender mailSender,
			EmailTemplate emailTemplate,
			@Value("${app.mail.from-address}") String fromAddress,
			@Value("${app.mail.from-name}") String fromName,
			@Value("${app.mail.admin-address}") String adminAddress
	) {
		this.mailSender = mailSender;
		this.emailTemplate = emailTemplate;
		this.fromAddress = MailValues.clean(fromAddress);
		this.fromName = MailValues.clean(fromName);
		this.adminAddress = MailValues.clean(adminAddress);
	}

	public void send(String to, EmailContent content) {
		send(to, content, fromName);
	}

	public void send(String to, EmailContent content, String brand) {
		MimeMessage message = mailSender.createMimeMessage();
		try {
			MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
			helper.setFrom(fromAddress, brand);
			helper.setTo(to);
			helper.setSubject(content.title());
			helper.setText(content.asText(), emailTemplate.render(brand, content));
		}
		catch (MessagingException | UnsupportedEncodingException exception) {
			throw new MailPreparationException(exception);
		}
		mailSender.send(message);
	}

	public void notifyAdmin(EmailContent content) {
		if (!adminAddress.isEmpty()) {
			send(adminAddress, content);
		}
	}
}
