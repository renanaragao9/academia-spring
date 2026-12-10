package br.com.academia.backend.service.auth;

import br.com.academia.backend.dto.requests.LoginRequest;
import br.com.academia.backend.dto.resources.AuthResponse;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LoginService {

	private final UserRepository userRepository;

	private final PasswordEncoder passwordEncoder;

	private final AuthTokenService authTokenService;

	public LoginService(
			UserRepository userRepository,
			PasswordEncoder passwordEncoder,
			AuthTokenService authTokenService
		) {
			this.userRepository = userRepository;
			this.passwordEncoder = passwordEncoder;
			this.authTokenService = authTokenService;
		}

	@Transactional
	public AuthResponse run(LoginRequest loginRequest) {
		User user = userRepository.findByEmailIgnoreCase(loginRequest.email().trim()).stream()
				.filter(candidate -> passwordEncoder.matches(loginRequest.password(), candidate.getPassword()))
				.findFirst()
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos."));

		return AuthResponse.from(authTokenService.issue(user), user);
	}
}
