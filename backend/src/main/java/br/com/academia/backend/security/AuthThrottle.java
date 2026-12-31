package br.com.academia.backend.security;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

@Component
public class AuthThrottle {

	static final int LOGIN_PER_EMAIL = 5;
	static final int LOGIN_PER_IP = 20;
	static final int TABLET_PER_STUDENT = 5;

	static final int TABLET_PER_DEVICE = 30;

	static final int REGISTER_PER_IP = 5;

	static final int POSTS_PER_STUDENT = 10;

	static final int COMMENTS_PER_STUDENT = 60;

	static final int MESSAGES_PER_STUDENT = 200;

	static final int GIFS_PER_STUDENT = 200;

	private static final Duration LOGIN_WINDOW = Duration.ofMinutes(15);
	private static final Duration REGISTER_WINDOW = Duration.ofHours(1);
	private static final int PURGE_SIZE = 10_000;

	private final Map<String, Window> windows = new ConcurrentHashMap<>();

	private final Clock clock;

	@Autowired
	public AuthThrottle() {
		this(Clock.systemUTC());
	}

	AuthThrottle(Clock clock) {
		this.clock = clock;
	}

	public <T> T login(HttpServletRequest request, String email, Supplier<T> attempt) {
		String emailKey = "login-email:" + email.trim().toLowerCase();
		String ipKey = "login-ip:" + clientIp(request);
		acquire(ipKey, LOGIN_PER_IP, LOGIN_WINDOW);
		acquire(emailKey, LOGIN_PER_EMAIL, LOGIN_WINDOW);

		T result = attempt.get();

		windows.remove(emailKey);
		windows.computeIfPresent(ipKey, (key, window) -> new Window(window.count() - 1, window.endsAt()));

		return result;
	}

	public <T> T identify(Long companyId, Long tabletId, String code, Supplier<T> attempt) {
		String studentKey = "tablet-student:" + companyId + ":" + code;
		String tabletKey = "tablet-device:" + tabletId;
		acquire(tabletKey, TABLET_PER_DEVICE, LOGIN_WINDOW);
		acquire(studentKey, TABLET_PER_STUDENT, LOGIN_WINDOW);

		T result = attempt.get();
		windows.remove(studentKey);
		windows.computeIfPresent(tabletKey, (key, window) -> new Window(window.count() - 1, window.endsAt()));

		return result;
	}

	public void changePassword(Long userId, Runnable attempt) {
		changePassword("password-user:" + userId, attempt);
	}

	public void changeStudentPassword(Long studentId, Runnable attempt) {
		changePassword("password-student:" + studentId, attempt);
	}

	private void changePassword(String key, Runnable attempt) {
		acquire(key, LOGIN_PER_EMAIL, LOGIN_WINDOW);

		attempt.run();

		windows.remove(key);
	}

	public void register(HttpServletRequest request) {
		acquire("register-ip:" + clientIp(request), REGISTER_PER_IP, REGISTER_WINDOW);
	}

	public void publish(Long studentId) {
		acquire("community-post:" + studentId, POSTS_PER_STUDENT, REGISTER_WINDOW);
	}

	public void comment(Long studentId) {
		acquire("community-comment:" + studentId, COMMENTS_PER_STUDENT, REGISTER_WINDOW);
	}

	public void message(Long studentId) {
		acquire("chat-message:" + studentId, MESSAGES_PER_STUDENT, REGISTER_WINDOW);
	}

	public void gifs(Long studentId) {
		acquire("chat-gifs:" + studentId, GIFS_PER_STUDENT, REGISTER_WINDOW);
	}

	private void acquire(String key, int max, Duration duration) {
		Instant now = clock.instant();

		if (windows.size() >= PURGE_SIZE) {
			windows.values().removeIf(window -> !window.endsAt().isAfter(now));
		}

		Window updated = windows.compute(key, (ignored, window) -> window == null || !window.endsAt().isAfter(now)
				? new Window(1, now.plus(duration))
				: new Window(Math.min(window.count() + 1, max + 1), window.endsAt()));

		if (updated.count() > max) {
			throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Aguarde alguns minutos e tente novamente.");
		}
	}

	private static String clientIp(HttpServletRequest request) {
		String remote = request.getRemoteAddr();
		String forwarded = request.getHeader("X-Forwarded-For");

		if (forwarded == null || forwarded.isBlank() || !isLoopback(remote)) {
			return remote;
		}

		return forwarded.substring(forwarded.lastIndexOf(',') + 1).trim();
	}

	private static boolean isLoopback(String address) {
		try {
			return InetAddress.getByName(address).isLoopbackAddress();
		} catch (UnknownHostException e) {
			return false;
		}
	}

	private record Window(int count, Instant endsAt) {
	}
}
