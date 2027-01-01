package br.com.academia.backend.controller;

import java.time.LocalDate;

import br.com.academia.backend.dto.requests.UsageRequest;
import br.com.academia.backend.dto.resources.UsageReportResponse;
import br.com.academia.backend.service.usage.UsageService;
import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class UsageController {

	private final UsageService usageService;

	public UsageController(UsageService usageService) {
		this.usageService = usageService;
	}

	@PostMapping("/usage")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void store(@Valid @RequestBody UsageRequest request) {
		usageService.store(request);
	}

	@GetMapping("/reports/usage")
	public UsageReportResponse report(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
			@RequestParam(required = false) Long userId) {
		return usageService.report(from, to, userId);
	}
}
