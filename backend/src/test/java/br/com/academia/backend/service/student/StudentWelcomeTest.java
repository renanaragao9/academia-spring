package br.com.academia.backend.service.student;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import br.com.academia.backend.mail.EmailTemplate;

import org.junit.jupiter.api.Test;

class StudentWelcomeTest {

	@Test
	void generatesDifferentTemporaryPasswords() {
		assertEquals(10, TemporaryPassword.generate().length());
		assertNotEquals(TemporaryPassword.generate(), TemporaryPassword.generate());
	}

	@Test
	void omitsTheButtonWithoutSiteUrl() {
		assertFalse(StudentWelcomeMailer.content(new StudentRegistered("Ana", "ana@example.com", "AL001", "FiqueFino", "Xy7pQm2Ka9"), StudentWelcomeMailer.loginUrl("")).hasAction());
	}

	@Test
	void showsTheTemporaryPasswordInBothVersions() {
		var content = StudentWelcomeMailer.content(new StudentRegistered("Ana Beatriz", "ana@example.com", "AL001", "FiqueFino", "Xy7pQm2Ka9"), StudentWelcomeMailer.loginUrl("https://academia.example/"));

		assertEquals("Boas-vindas, Ana!", content.title());
		assertTrue(content.asText().contains("Senha temporária: Xy7pQm2Ka9"));
		assertTrue(new EmailTemplate().render("FiqueFino", content).contains("Xy7pQm2Ka9"));
		assertTrue(content.asText().contains("https://academia.example/aluno/entrar"));
		assertTrue(new EmailTemplate().render("FiqueFino", content).contains("href=\"https://academia.example/aluno/entrar\""));
	}
}
