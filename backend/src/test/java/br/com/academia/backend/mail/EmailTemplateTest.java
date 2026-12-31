package br.com.academia.backend.mail;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class EmailTemplateTest {

	private final EmailTemplate template = new EmailTemplate();

	@Test
	void escapesValuesAndOmitsTheButtonWithoutAction() {
		String html = template.render("Academia", EmailContent.of("Olá <b>", "Valor {{brand}} $1"));

		assertTrue(html.contains("Olá &lt;b&gt;"));
		assertTrue(html.contains("Valor {{brand}} $1"));
		assertFalse(html.contains("<a href"));
	}

	@Test
	void rendersOnlyWebLinks() {
		EmailContent content = EmailContent.of("Título", "Texto");

		assertTrue(template.render("Academia", content.withAction("Abrir", "https://example.com")).contains("href=\"https://example.com\""));
		assertThrows(IllegalArgumentException.class, () -> template.render("Academia", content.withAction("Abrir", "javascript:alert(1)")));
	}
}
