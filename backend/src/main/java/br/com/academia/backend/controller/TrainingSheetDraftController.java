package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.TrainingSheetDraftRequest;
import br.com.academia.backend.dto.resources.TrainingSheetDraftResponse;
import br.com.academia.backend.service.trainingsheetdraft.TrainingSheetDraftService;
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
@RequestMapping("/api/training-sheets/drafts")
public class TrainingSheetDraftController {

	private final TrainingSheetDraftService service;

	public TrainingSheetDraftController(TrainingSheetDraftService service) {
		this.service = service;
	}

	@GetMapping
	public List<TrainingSheetDraftResponse> index() {
		return service.index();
	}

	@GetMapping("/{id}")
	public TrainingSheetDraftResponse show(@PathVariable Long id) {
		return service.show(id);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public TrainingSheetDraftResponse store(@Valid @RequestBody TrainingSheetDraftRequest request) {
		return service.store(request);
	}

	@PutMapping("/{id}")
	public TrainingSheetDraftResponse update(@PathVariable Long id, @Valid @RequestBody TrainingSheetDraftRequest request) {
		return service.update(id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		service.delete(id);
	}
}
