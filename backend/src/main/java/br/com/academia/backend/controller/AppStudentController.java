package br.com.academia.backend.controller;

import br.com.academia.backend.dto.requests.AppStudentLoginRequest;
import br.com.academia.backend.dto.requests.PasswordRequest;
import br.com.academia.backend.dto.resources.AppStudentLoginResponse;
import br.com.academia.backend.dto.resources.AppStudentResponse;
import br.com.academia.backend.security.AuthThrottle;
import br.com.academia.backend.service.appstudent.AppStudentAuthService;
import br.com.academia.backend.service.appstudent.AppStudentService;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import br.com.academia.backend.service.exercise.ExerciseMediaService;
import br.com.academia.backend.storage.PhotoStorage;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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
@RequestMapping("/api/app-student")
public class AppStudentController {

	private static final String TOKEN = "X-Student-Token";

	private final AppStudentAuthService auth;

	private final AppStudentService app;

	private final AuthThrottle authThrottle;

	public AppStudentController(AppStudentAuthService auth, AppStudentService app, AuthThrottle authThrottle) {
		this.auth = auth;
		this.app = app;
		this.authThrottle = authThrottle;
	}

	@PostMapping("/login")
	public AppStudentLoginResponse login(@Valid @RequestBody AppStudentLoginRequest loginRequest, HttpServletRequest request) {
		return authThrottle.login(request, "student:" + loginRequest.email().trim(), () -> auth.login(loginRequest));
	}

	@PostMapping("/logout")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void logout(@RequestHeader(value = TOKEN, required = false) String token) {
		auth.logout(token);
	}

	@GetMapping("/me")
	public AppStudentResponse show(@RequestHeader(value = TOKEN, required = false) String token) {
		return app.show(token);
	}

	@PutMapping("/password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void changePassword(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody PasswordRequest passwordRequest) {
		authThrottle.changeStudentPassword(auth.require(token).getId(), () -> auth.changePassword(token, passwordRequest));
	}

	@GetMapping("/logo")
	public ResponseEntity<byte[]> logo(@RequestHeader(value = TOKEN, required = false) String token) {
		return image(app.logo(token));
	}

	@GetMapping("/photo")
	public ResponseEntity<byte[]> photo(@RequestHeader(value = TOKEN, required = false) String token) {
		return image(app.photo(token));
	}

	@PutMapping(path = "/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void uploadPhoto(@RequestHeader(value = TOKEN, required = false) String token, @RequestPart MultipartFile file) {
		app.uploadPhoto(token, file);
	}

	@DeleteMapping("/photo")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deletePhoto(@RequestHeader(value = TOKEN, required = false) String token) {
		app.deletePhoto(token);
	}

	@GetMapping("/exercises/{id}/image")
	public ResponseEntity<byte[]> exerciseImage(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return image(app.exercise(token, id, ExerciseMediaKind.IMAGE));
	}

	@GetMapping("/exercises/{id}/gif")
	public ResponseEntity<byte[]> exerciseGif(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return image(app.exercise(token, id, ExerciseMediaKind.GIF));
	}

	private static ResponseEntity<byte[]> image(PhotoStorage.Photo photo) {
		return ResponseEntity.ok().contentType(photo.contentType()).body(photo.content());
	}

	private static ResponseEntity<byte[]> image(ExerciseMediaService.Media file) {
		return ResponseEntity.ok().contentType(file.contentType()).body(file.content());
	}
}
