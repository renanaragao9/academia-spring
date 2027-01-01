package br.com.academia.backend.controller;

import br.com.academia.backend.dto.resources.NotificationPageResponse;
import br.com.academia.backend.service.appstudent.AppStudentAuthService;
import br.com.academia.backend.service.notification.StudentNotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app-student/notifications")
public class AppStudentNotificationController {

	private static final String TOKEN = "X-Student-Token";

	private final AppStudentAuthService auth;

	private final StudentNotificationService notifications;

	public AppStudentNotificationController(AppStudentAuthService auth, StudentNotificationService notifications) {
		this.auth = auth;
		this.notifications = notifications;
	}

	@GetMapping
	public NotificationPageResponse index(
			@RequestHeader(value = TOKEN, required = false) String token,
			@RequestParam(required = false) Long before,
			@RequestParam(defaultValue = "false") boolean unread) {
		return notifications.page(auth.require(token), before, unread);
	}

	@PutMapping("/{id}/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void read(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		notifications.read(auth.require(token), id);
	}

	@PutMapping("/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void readAll(@RequestHeader(value = TOKEN, required = false) String token) {
		notifications.readAll(auth.require(token));
	}
}
