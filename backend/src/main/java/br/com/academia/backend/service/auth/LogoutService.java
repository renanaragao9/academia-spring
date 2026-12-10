package br.com.academia.backend.service.auth;

import org.springframework.stereotype.Service;

@Service
public class LogoutService {

	private final AuthTokenService authTokenService;

	public LogoutService(AuthTokenService authTokenService) {
		this.authTokenService = authTokenService;
	}

	public void run(String authorization) {
		authTokenService.revoke(authorization);
	}
}
