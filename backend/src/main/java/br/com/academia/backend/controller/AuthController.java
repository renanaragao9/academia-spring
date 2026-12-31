package br.com.academia.backend.controller;

import br.com.academia.backend.security.AuthThrottle;
import jakarta.servlet.http.HttpServletRequest;
import br.com.academia.backend.dto.requests.LoginRequest;
import br.com.academia.backend.dto.requests.PasswordRequest;
import br.com.academia.backend.dto.requests.ProfileRequest;
import br.com.academia.backend.dto.requests.RegisterRequest;
import br.com.academia.backend.dto.resources.AuthResponse;
import br.com.academia.backend.dto.resources.ProfileResponse;
import br.com.academia.backend.dto.resources.SessionResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.auth.LoginService;
import br.com.academia.backend.service.auth.LogoutService;
import br.com.academia.backend.service.auth.MeService;
import br.com.academia.backend.service.auth.ProfilePhotoService;
import br.com.academia.backend.service.auth.ProfileService;
import br.com.academia.backend.service.auth.RegisterService;
import br.com.academia.backend.service.company.CompanyPhotoService;
import br.com.academia.backend.storage.PhotoStorage;
import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final LoginService loginService;

	private final RegisterService registerService;

	private final MeService meService;

	private final LogoutService logoutService;

	private final ProfileService profileService;

	private final ProfilePhotoService profilePhotoService;

	private final CompanyPhotoService companyPhotoService;

	private final AuthThrottle authThrottle;

	public AuthController(
			LoginService loginService,
			RegisterService registerService,
			MeService meService,
			LogoutService logoutService,
			ProfileService profileService,
			ProfilePhotoService profilePhotoService,
			CompanyPhotoService companyPhotoService,
			AuthThrottle authThrottle
		) {
			this.loginService = loginService;
			this.registerService = registerService;
			this.meService = meService;
			this.logoutService = logoutService;
			this.profileService = profileService;
			this.profilePhotoService = profilePhotoService;
			this.companyPhotoService = companyPhotoService;
			this.authThrottle = authThrottle;
		}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request) {
		return authThrottle.login(request, loginRequest.email(), () -> loginService.run(loginRequest));
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public AuthResponse register(@Valid @RequestBody RegisterRequest registerRequest, HttpServletRequest request) {
		authThrottle.register(request);
		return registerService.run(registerRequest);
	}

	@GetMapping("/me")
	public SessionResponse me(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		return meService.run(authorization);
	}

	@GetMapping("/profile")
	public ProfileResponse profile(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		return profileService.show(authorization);
	}

	@PostMapping("/logout")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		logoutService.run(authorization);
	}

	@PutMapping("/profile")
	public ProfileResponse updateProfile(
			@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
			@Valid @RequestBody ProfileRequest profileRequest
	) {
		return profileService.update(authorization, profileRequest);
	}

	@GetMapping("/profile/photo")
	public ResponseEntity<byte[]> photo(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		PhotoStorage.Photo photo = profilePhotoService.download(authorization);

		return ResponseEntity.ok().contentType(photo.contentType()).body(photo.content());
	}

	@PutMapping(path = "/profile/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ProfileResponse uploadPhoto(
			@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
			@RequestPart MultipartFile file
	) {
		return profilePhotoService.upload(authorization, file);
	}

	@DeleteMapping("/profile/photo")
	public ProfileResponse deletePhoto(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		return profilePhotoService.delete(authorization);
	}

	@GetMapping("/company/photo")
	public ResponseEntity<byte[]> companyPhoto() {
		PhotoStorage.Photo photo = companyPhotoService.download();

		return ResponseEntity.ok().contentType(photo.contentType()).body(photo.content());
	}

	@PutMapping("/password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void changePassword(
			@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
			@Valid @RequestBody PasswordRequest passwordRequest
	) {
		Long userId = CurrentUser.get().map(AuthenticatedUser::id).orElse(null);
		authThrottle.changePassword(userId, () -> profileService.changePassword(authorization, passwordRequest));
	}
}
