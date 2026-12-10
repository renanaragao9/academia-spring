package br.com.academia.backend.service.auth;

import br.com.academia.backend.dto.resources.SessionResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MeService {

	private final AuthTokenService authTokenService;

	public MeService(AuthTokenService authTokenService) {
		this.authTokenService = authTokenService;
	}

	@Transactional
	public SessionResponse run(String authorization) {
		return SessionResponse.from(authTokenService.authenticate(authorization));
	}
}
