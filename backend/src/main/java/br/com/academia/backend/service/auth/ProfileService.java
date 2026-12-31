package br.com.academia.backend.service.auth;

import br.com.academia.backend.dto.requests.PasswordRequest;
import br.com.academia.backend.dto.requests.ProfileRequest;
import br.com.academia.backend.dto.resources.ProfileResponse;
import br.com.academia.backend.entity.User;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProfileService {

	private final AuthTokenService authTokenService;

	private final PasswordEncoder passwordEncoder;

	public ProfileService(AuthTokenService authTokenService, PasswordEncoder passwordEncoder) {
		this.authTokenService = authTokenService;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional
	public ProfileResponse show(String authorization) {
		return ProfileResponse.from(authTokenService.authenticate(authorization));
	}

	@Transactional
	public ProfileResponse update(String authorization, ProfileRequest profileRequest) {
		User user = authTokenService.authenticate(authorization);
		user.setName(profileRequest.name().trim());
		user.setPhone(profileRequest.phone() == null || profileRequest.phone().isBlank() ? null : profileRequest.phone().trim());

		return ProfileResponse.from(user);
	}

	@Transactional
	public void changePassword(String authorization, PasswordRequest passwordRequest) {
		User user = authTokenService.authenticate(authorization);
		if (!passwordEncoder.matches(passwordRequest.currentPassword(), user.getPassword())) {
			throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "A senha atual não confere.");
		}
		if (passwordEncoder.matches(passwordRequest.newPassword(), user.getPassword())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "A nova senha deve ser diferente da atual.");
		}

		user.setPassword(passwordEncoder.encode(passwordRequest.newPassword()));
		authTokenService.revokeOthers(user, authorization);
	}
}
