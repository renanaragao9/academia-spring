package br.com.academia.backend.security;

import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AuthThrottleTest {

	private final AuthThrottle throttle = new AuthThrottle();

	private void failLogin(MockHttpServletRequest request, String email) {
		assertThrows(IllegalStateException.class, () -> throttle.login(request, email, () -> {
			throw new IllegalStateException("senha errada");
		}));
	}

	@Test
	void blocksEmailAfterTooManyFailures() {
		MockHttpServletRequest request = new MockHttpServletRequest();

		for (int i = 0; i < AuthThrottle.LOGIN_PER_EMAIL; i++) {
			failLogin(request, "a@a.com");
		}

		assertThrows(ResponseStatusException.class, () -> throttle.login(request, " A@a.com ", () -> "ok"));
		assertDoesNotThrow(() -> throttle.login(request, "b@a.com", () -> "ok"));
	}

	@Test
	void successfulLoginsDoNotCount() {
		MockHttpServletRequest request = new MockHttpServletRequest();

		for (int i = 0; i < AuthThrottle.LOGIN_PER_IP * 2; i++) {
			assertDoesNotThrow(() -> throttle.login(request, "a@a.com", () -> "ok"));
		}
	}

	@Test
	void ignoresForwardedHeaderFromRemoteCaller() {
		for (int i = 0; i < AuthThrottle.REGISTER_PER_IP; i++) {
			throttle.register(remote("10.0.0.1", "1.1.1." + i));
		}

		assertThrows(ResponseStatusException.class, () -> throttle.register(remote("10.0.0.1", "9.9.9.9")));
	}

	private static MockHttpServletRequest remote(String address, String forwarded) {
		MockHttpServletRequest request = new MockHttpServletRequest();
		request.setRemoteAddr(address);
		request.addHeader("X-Forwarded-For", forwarded);
		return request;
	}
}
