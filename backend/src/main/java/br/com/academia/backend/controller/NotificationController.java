package br.com.academia.backend.controller;

import br.com.academia.backend.dto.resources.NotificationPageResponse;
import br.com.academia.backend.service.notification.NotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

	private final NotificationService notificationService;

	public NotificationController(NotificationService notificationService) {
		this.notificationService = notificationService;
	}

	@GetMapping
	public NotificationPageResponse index(@RequestParam(required = false) Long before, @RequestParam(defaultValue = "false") boolean unread) {
		return notificationService.page(before, unread);
	}

	@PutMapping("/{id}/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void read(@PathVariable Long id) {
		notificationService.read(id);
	}

	@PutMapping("/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void readAll() {
		notificationService.readAll();
	}
}
