package br.com.academia.backend.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.sql.SQLException;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mock.web.MockHttpServletRequest;

class ApiExceptionHandlerTest {

	private static String detail(String constraint) {
		return detail(new RuntimeException(constraint));
	}

	private static String detail(Exception cause) {
		return new ApiExceptionHandler()
				.conflict(new DataIntegrityViolationException("erro", cause), new MockHttpServletRequest("POST", "/users"))
				.getDetail();
	}

	@Test
	void explainsRepeatedUserEmail() {
		assertEquals("Este e-mail já foi usado por outro usuário da academia.", detail("users_company_id_email_key"));
		assertEquals("Já existe um registro com esses dados.", detail("outra_chave"));
	}

	@Test
	void explainsRepeatedRoleNameAndLongText() {
		assertEquals("Já existe um perfil com esse nome.", detail("roles_company_id_name_key"));
		assertEquals("Um dos campos passou do tamanho permitido.", detail(new SQLException("erro", "22001")));
	}
}
