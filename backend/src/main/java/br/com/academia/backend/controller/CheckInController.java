package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.CheckInRequest;
import br.com.academia.backend.dto.resources.CheckInResponse;
import br.com.academia.backend.service.checkin.CheckInService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/check-ins")
public class CheckInController {

	private final CheckInService checkInService;

	public CheckInController(CheckInService checkInService) {
		this.checkInService = checkInService;
	}

	@GetMapping
	public List<CheckInResponse> index(@RequestParam Long studentId) {
		return checkInService.index(studentId);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public CheckInResponse store(@Valid @RequestBody CheckInRequest request) {
		return checkInService.store(request.studentId());
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		checkInService.delete(id);
	}
}
