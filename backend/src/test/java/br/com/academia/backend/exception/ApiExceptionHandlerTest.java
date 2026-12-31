package br.com.academia.backend.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mock.web.MockHttpServletRequest;

class ApiExceptionHandlerTest {

	private static String detail(String constraint) {
		return new ApiExceptionHandler()
				.conflict(new DataIntegrityViolationException("erro", new RuntimeException(constraint)), new MockHttpServletRequest("POST", "/users"))
				.getDetail();
	}

	@Test
	void explainsRepeatedUserEmail() {
		assertEquals("Este e-mail já foi usado por outro usuário da academia.", detail("users_company_id_email_key"));
		assertEquals("Já existe um registro com esses dados.", detail("outra_chave"));
	}
}
