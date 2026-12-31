package br.com.academia.backend.service.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.academia.backend.dto.requests.PasswordRequest;
import br.com.academia.backend.dto.requests.ProfileRequest;
import br.com.academia.backend.entity.User;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class ProfileServiceTest {

	private static final String AUTHORIZATION = "Bearer atual";

	private final AuthTokenService tokens = mock(AuthTokenService.class);

	private final PasswordEncoder encoder = mock(PasswordEncoder.class);

	private final ProfileService service = new ProfileService(tokens, encoder);

	private final User user = new User();

	@BeforeEach
	void setUp() {
		user.setPassword("hash-antigo");
		when(tokens.authenticate(AUTHORIZATION)).thenReturn(user);
		when(encoder.matches("senha-antiga", "hash-antigo")).thenReturn(true);
		when(encoder.encode("senha-nova")).thenReturn("hash-novo");
	}

	@Test
	void changesThePasswordAndClosesOtherSessions() {
		service.changePassword(AUTHORIZATION, new PasswordRequest("senha-antiga", "senha-nova"));

		assertEquals("hash-novo", user.getPassword());
		verify(tokens).revokeOthers(user, AUTHORIZATION);
	}

	@Test
	void refusesAWrongOrRepeatedPassword() {
		assertEquals(HttpStatus.UNPROCESSABLE_CONTENT, refusal("errada", "senha-nova"));
		assertEquals(HttpStatus.CONFLICT, refusal("senha-antiga", "senha-antiga"));
		assertEquals("hash-antigo", user.getPassword());
		verify(tokens, never()).revokeOthers(any(), any());
	}

	@Test
	void updatesNameAndPhone() {
		service.update(AUTHORIZATION, new ProfileRequest(" Ana ", " "));

		assertEquals("Ana", user.getName());
		assertNull(user.getPhone());
	}

	private Object refusal(String current, String next) {
		return assertThrows(ResponseStatusException.class,
				() -> service.changePassword(AUTHORIZATION, new PasswordRequest(current, next))).getStatusCode();
	}
}
