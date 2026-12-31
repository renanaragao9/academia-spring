package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.TrainingSheetTemplateRequest;
import br.com.academia.backend.dto.resources.TrainingSheetTemplateResponse;
import br.com.academia.backend.service.trainingsheettemplate.TrainingSheetTemplateService;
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
@RequestMapping("/api/training-sheets/templates")
public class TrainingSheetTemplateController {

	private final TrainingSheetTemplateService service;

	public TrainingSheetTemplateController(TrainingSheetTemplateService service) {
		this.service = service;
	}

	@GetMapping
	public List<TrainingSheetTemplateResponse> index() {
		return service.index();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public TrainingSheetTemplateResponse store(@Valid @RequestBody TrainingSheetTemplateRequest request) {
		return service.store(request);
	}

	@PutMapping("/{id}")
	public TrainingSheetTemplateResponse update(@PathVariable Long id, @Valid @RequestBody TrainingSheetTemplateRequest request) {
		return service.update(id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		service.delete(id);
	}
}
