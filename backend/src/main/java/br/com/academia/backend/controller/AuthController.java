package br.com.academia.backend.controller;

import br.com.academia.backend.dto.requests.LoginRequest;
import br.com.academia.backend.dto.requests.RegisterRequest;
import br.com.academia.backend.dto.resources.AuthResponse;
import br.com.academia.backend.dto.resources.SessionResponse;
import br.com.academia.backend.service.auth.LoginService;
import br.com.academia.backend.service.auth.LogoutService;
import br.com.academia.backend.service.auth.MeService;
import br.com.academia.backend.service.auth.RegisterService;
import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final LoginService loginService;

	private final RegisterService registerService;

	private final MeService meService;

	private final LogoutService logoutService;

	public AuthController(
			LoginService loginService,
			RegisterService registerService,
			MeService meService,
			LogoutService logoutService
		) {
			this.loginService = loginService;
			this.registerService = registerService;
			this.meService = meService;
			this.logoutService = logoutService;
		}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest loginRequest) {
		return loginService.run(loginRequest);
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public AuthResponse register(@Valid @RequestBody RegisterRequest registerRequest) {
		return registerService.run(registerRequest);
	}

	@GetMapping("/me")
	public SessionResponse me(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		return meService.run(authorization);
	}

	@PostMapping("/logout")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		logoutService.run(authorization);
	}
}
