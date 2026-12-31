package br.com.academia.backend.mail;

import java.util.Properties;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

@Configuration
public class MailConfig {

	private static final String TIMEOUT_MILLIS = "10000";

	@Bean
	public JavaMailSender javaMailSender(
			@Value("${app.mail.host}") String host,
			@Value("${app.mail.port}") int port,
			@Value("${app.mail.username}") String username,
			@Value("${app.mail.password}") String password,
			@Value("${app.mail.encryption}") String encryption
	) {
		JavaMailSenderImpl sender = new JavaMailSenderImpl();
		sender.setHost(MailValues.clean(host));
		sender.setPort(port);
		sender.setDefaultEncoding("UTF-8");

		Properties properties = sender.getJavaMailProperties();
		properties.put("mail.smtp.connectiontimeout", TIMEOUT_MILLIS);
		properties.put("mail.smtp.timeout", TIMEOUT_MILLIS);
		properties.put("mail.smtp.writetimeout", TIMEOUT_MILLIS);

		String user = MailValues.clean(username);
		if (!user.isEmpty()) {
			sender.setUsername(user);
			sender.setPassword(MailValues.clean(password));
			properties.put("mail.smtp.auth", "true");
		}

		String security = MailValues.clean(encryption);
		if (security.equalsIgnoreCase("tls")) {
			properties.put("mail.smtp.starttls.enable", "true");
			properties.put("mail.smtp.starttls.required", "true");
		}
		if (security.equalsIgnoreCase("ssl")) {
			properties.put("mail.smtp.ssl.enable", "true");
		}

		return sender;
	}
}
