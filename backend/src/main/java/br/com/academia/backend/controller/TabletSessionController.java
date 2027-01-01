package br.com.academia.backend.controller;

import br.com.academia.backend.dto.requests.StudentEventRequest;
import br.com.academia.backend.dto.requests.TabletSessionRequest;
import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.dto.resources.TabletStudentResponse;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import br.com.academia.backend.service.studentevent.StudentEventService;
import br.com.academia.backend.service.tablet.TabletMediaService;
import br.com.academia.backend.service.tablet.TabletSessionService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/tablet")
public class TabletSessionController {

	private static final String TOKEN = "X-Tablet-Token";

	private final TabletSessionService sessions;

	private final TabletMediaService media;

	private final StudentEventService events;

	public TabletSessionController(TabletSessionService sessions, TabletMediaService media, StudentEventService events) {
		this.sessions = sessions;
		this.media = media;
		this.events = events;
	}

	@GetMapping("/cover")
	public ResponseEntity<byte[]> cover(@RequestHeader(value = TOKEN, required = false) String token) {
		return ImageDownload.response(media.cover(token));
	}

	@GetMapping("/exercises/{id}/gif")
	public ResponseEntity<byte[]> exerciseGif(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return ImageDownload.response(media.exercise(token, id, ExerciseMediaKind.GIF));
	}

	@GetMapping("/exercises/{id}/image")
	public ResponseEntity<byte[]> exerciseImage(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return ImageDownload.response(media.exercise(token, id, ExerciseMediaKind.IMAGE));
	}

	@GetMapping("/home")
	public PublicCompanyResponse home(@RequestHeader(value = TOKEN, required = false) String token) {
		return sessions.home(token);
	}

	@PostMapping("/events")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void events(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody StudentEventRequest request) {
		events.store(sessions.student(token), StudentEventService.TOTEM, request);
	}

	@GetMapping("/logo")
	public ResponseEntity<byte[]> logo(@RequestHeader(value = TOKEN, required = false) String token) {
		return ImageDownload.response(media.logo(token));
	}

	@GetMapping("/photo")
	public ResponseEntity<byte[]> photo(@RequestHeader(value = TOKEN, required = false) String token) {
		return ImageDownload.response(media.studentPhoto(token));
	}

	@PostMapping("/check-in")
	public TabletStudentResponse checkIn(@RequestHeader(value = TOKEN, required = false) String token) {
		return sessions.checkIn(token);
	}

	@PostMapping("/session")
	public TabletStudentResponse enter(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody TabletSessionRequest request) {
		return sessions.enter(token, request);
	}

	@PostMapping(path = "/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public TabletStudentResponse uploadPhoto(@RequestHeader(value = TOKEN, required = false) String token, @RequestPart MultipartFile file) {
		return media.uploadStudentPhoto(token, file);
	}

	@DeleteMapping("/session")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void leave(@RequestHeader(value = TOKEN, required = false) String token) {
		sessions.leave(token);
	}
}
