package br.com.academia.backend.controller;

import br.com.academia.backend.dto.requests.AppStudentLoginRequest;
import br.com.academia.backend.dto.requests.PasswordRequest;
import br.com.academia.backend.dto.resources.AppStudentLoginResponse;
import br.com.academia.backend.dto.resources.AppStudentResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.security.AuthThrottle;
import br.com.academia.backend.dto.requests.StudentEventRequest;
import br.com.academia.backend.service.studentevent.StudentEventService;
import br.com.academia.backend.service.appstudent.AppStudentAuthService;
import br.com.academia.backend.service.appstudent.AppStudentService;
import br.com.academia.backend.service.checkin.CheckInService;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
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

	private final StudentEventService events;

	private final CheckInService checkInService;

	public AppStudentController(AppStudentAuthService auth, AppStudentService app, AuthThrottle authThrottle, StudentEventService events, CheckInService checkInService) {
		this.auth = auth;
		this.app = app;
		this.authThrottle = authThrottle;
		this.events = events;
		this.checkInService = checkInService;
	}

	@GetMapping("/exercises/{id}/gif")
	public ResponseEntity<byte[]> exerciseGif(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return ImageDownload.response(app.exercise(token, id, ExerciseMediaKind.GIF));
	}

	@GetMapping("/exercises/{id}/image")
	public ResponseEntity<byte[]> exerciseImage(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return ImageDownload.response(app.exercise(token, id, ExerciseMediaKind.IMAGE));
	}

	@PostMapping("/check-in")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void checkIn(@RequestHeader(value = TOKEN, required = false) String token) {
		Student student = auth.require(token);
		checkInService.store(student.getId());
		events.checkIn(student, StudentEventService.APP);
	}

	@PostMapping("/events")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void events(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody StudentEventRequest eventRequest) {
		events.store(auth.require(token), StudentEventService.APP, eventRequest);
	}

	@GetMapping("/logo")
	public ResponseEntity<byte[]> logo(@RequestHeader(value = TOKEN, required = false) String token) {
		return ImageDownload.response(app.logo(token));
	}

	@GetMapping("/photo")
	public ResponseEntity<byte[]> photo(@RequestHeader(value = TOKEN, required = false) String token) {
		return ImageDownload.response(app.photo(token));
	}

	@GetMapping("/me")
	public AppStudentResponse show(@RequestHeader(value = TOKEN, required = false) String token) {
		return app.show(token);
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

	@PutMapping("/password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void changePassword(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody PasswordRequest passwordRequest) {
		authThrottle.changeStudentPassword(auth.require(token).getId(), () -> auth.changePassword(token, passwordRequest));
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
}
