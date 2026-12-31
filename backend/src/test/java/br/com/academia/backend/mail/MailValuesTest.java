package br.com.academia.backend.mail;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class MailValuesTest {

	@Test
	void removesQuotesAndTreatsNullAsEmpty() {
		assertEquals("", MailValues.clean("null"));
		assertEquals("", MailValues.clean(null));
		assertEquals("admin@example.com", MailValues.clean("\"admin@example.com\""));
		assertEquals("127.0.0.1", MailValues.clean(" 127.0.0.1 "));
	}
}
