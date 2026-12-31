package br.com.academia.backend.service.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

import br.com.academia.backend.entity.AuthToken;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.AuthTokenRepository;
import br.com.academia.backend.security.AuthenticatedUser;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthTokenService {

	private static final long VALIDITY_DAYS = 7;

	private static final String BEARER = "Bearer ";

	private static final SecureRandom RANDOM = new SecureRandom();

	private final AuthTokenRepository authTokenRepository;

	public AuthTokenService(AuthTokenRepository authTokenRepository) {
		this.authTokenRepository = authTokenRepository;
	}

	@Transactional
	public String issue(User user) {
		String token = generate();

		AuthToken authToken = new AuthToken();
		authToken.setTokenHash(hash(token));
		authToken.setUser(user);
		authToken.setExpiresAt(LocalDateTime.now().plusDays(VALIDITY_DAYS));
		authTokenRepository.save(authToken);

		return token;
	}

	@Transactional
	public Optional<AuthenticatedUser> resolve(String authorization) {
		return validToken(authorization).map(authToken -> AuthenticatedUser.from(authToken.getUser()));
	}

	@Transactional
	public User authenticate(String authorization) {
		return validToken(authorization).orElseThrow(AuthTokenService::unauthenticated).getUser();
	}

	@Transactional
	public void revoke(String authorization) {
		bearer(authorization).map(AuthTokenService::hash).ifPresent(authTokenRepository::deleteByTokenHash);
	}

	@Transactional
	public void revokeOthers(User user, String authorization) {
		bearer(authorization).map(AuthTokenService::hash)
				.ifPresent(current -> authTokenRepository.deleteByUserIdAndTokenHashNot(user.getId(), current));
	}

	private Optional<AuthToken> validToken(String authorization) {
		Optional<AuthToken> found = bearer(authorization).map(AuthTokenService::hash).flatMap(authTokenRepository::findByTokenHash);

		if (found.isPresent() && found.get().getExpiresAt().isBefore(LocalDateTime.now())) {
			authTokenRepository.delete(found.get());

			return Optional.empty();
		}

		return found.filter(authToken -> !"inactive".equals(authToken.getUser().getStatus()));
	}

	private static Optional<String> bearer(String authorization) {
		if (authorization == null || !authorization.startsWith(BEARER) || authorization.length() == BEARER.length()) {
			return Optional.empty();
		}

		return Optional.of(authorization.substring(BEARER.length()).trim());
	}

	public static String generate() {
		byte[] bytes = new byte[32];
		RANDOM.nextBytes(bytes);

		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	public static String hash(String token) {
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));

			return HexFormat.of().formatHex(digest);
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException(e);
		}
	}

	static ResponseStatusException unauthenticated() {
		return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Não autenticado.");
	}
}
