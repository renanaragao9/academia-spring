package br.com.academia.backend.controller;

import br.com.academia.backend.dto.requests.TabletSessionRequest;
import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.dto.resources.TabletStudentResponse;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import br.com.academia.backend.service.exercise.ExerciseMediaService;
import br.com.academia.backend.service.tablet.TabletMediaService;
import br.com.academia.backend.service.tablet.TabletSessionService;
import br.com.academia.backend.storage.PhotoStorage;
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

	public TabletSessionController(TabletSessionService sessions, TabletMediaService media) {
		this.sessions = sessions;
		this.media = media;
	}

	@GetMapping("/home")
	public PublicCompanyResponse home(@RequestHeader(value = TOKEN, required = false) String token) {
		return sessions.home(token);
	}

	@PostMapping("/session")
	public TabletStudentResponse enter(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody TabletSessionRequest request) {
		return sessions.enter(token, request);
	}

	@DeleteMapping("/session")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void leave(@RequestHeader(value = TOKEN, required = false) String token) {
		sessions.leave(token);
	}

	@PostMapping("/check-in")
	public TabletStudentResponse checkIn(@RequestHeader(value = TOKEN, required = false) String token) {
		return sessions.checkIn(token);
	}

	@GetMapping("/logo")
	public ResponseEntity<byte[]> logo(@RequestHeader(value = TOKEN, required = false) String token) {
		return image(media.logo(token));
	}

	@GetMapping("/cover")
	public ResponseEntity<byte[]> cover(@RequestHeader(value = TOKEN, required = false) String token) {
		return image(media.cover(token));
	}

	@GetMapping("/photo")
	public ResponseEntity<byte[]> photo(@RequestHeader(value = TOKEN, required = false) String token) {
		return image(media.studentPhoto(token));
	}

	@PostMapping(path = "/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public TabletStudentResponse uploadPhoto(@RequestHeader(value = TOKEN, required = false) String token, @RequestPart MultipartFile file) {
		return media.uploadStudentPhoto(token, file);
	}

	@GetMapping("/exercises/{id}/image")
	public ResponseEntity<byte[]> exerciseImage(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return image(media.exercise(token, id, ExerciseMediaKind.IMAGE));
	}

	@GetMapping("/exercises/{id}/gif")
	public ResponseEntity<byte[]> exerciseGif(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return image(media.exercise(token, id, ExerciseMediaKind.GIF));
	}

	private static ResponseEntity<byte[]> image(PhotoStorage.Photo photo) {
		return image(photo.content(), photo.contentType());
	}

	private static ResponseEntity<byte[]> image(ExerciseMediaService.Media file) {
		return image(file.content(), file.contentType());
	}

	private static ResponseEntity<byte[]> image(byte[] content, MediaType contentType) {
		return ResponseEntity.ok().contentType(contentType).body(content);
	}
}
