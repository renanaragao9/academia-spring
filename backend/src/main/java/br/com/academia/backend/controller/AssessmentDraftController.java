package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.AssessmentDraftRequest;
import br.com.academia.backend.dto.resources.AssessmentDraftResponse;
import br.com.academia.backend.service.assessmentdraft.AssessmentDraftService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assessments/drafts")
public class AssessmentDraftController {

	private final AssessmentDraftService service;

	public AssessmentDraftController(AssessmentDraftService service) {
		this.service = service;
	}

	@GetMapping
	public List<AssessmentDraftResponse> index() {
		return service.index();
	}

	@GetMapping("/{id}")
	public AssessmentDraftResponse show(@PathVariable Long id) {
		return service.show(id);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public AssessmentDraftResponse store(@Valid @RequestBody AssessmentDraftRequest request) {
		return service.store(request);
	}

	@PutMapping("/{id}")
	public AssessmentDraftResponse update(@PathVariable Long id, @Valid @RequestBody AssessmentDraftRequest request) {
		return service.update(id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		service.delete(id);
	}
}
