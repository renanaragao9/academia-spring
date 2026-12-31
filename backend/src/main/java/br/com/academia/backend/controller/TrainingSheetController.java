package br.com.academia.backend.controller;

import br.com.academia.backend.service.trainingsheet.UpdateFullTrainingSheetService;
import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.FullTrainingSheetRequest;
import br.com.academia.backend.dto.requests.TrainingSheetRequest;
import br.com.academia.backend.dto.resources.FullTrainingSheetResponse;
import br.com.academia.backend.dto.resources.TrainingSheetResponse;
import br.com.academia.backend.service.trainingsheet.DeleteTrainingSheetService;
import br.com.academia.backend.service.trainingsheet.IndexTrainingSheetService;
import br.com.academia.backend.service.trainingsheet.ShowFullTrainingSheetService;
import br.com.academia.backend.service.trainingsheet.ShowTrainingSheetService;
import br.com.academia.backend.service.trainingsheet.StoreFullTrainingSheetService;
import br.com.academia.backend.service.trainingsheet.StoreTrainingSheetService;
import br.com.academia.backend.service.trainingsheet.UpdateTrainingSheetService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/training-sheets")
public class TrainingSheetController {

	private final IndexTrainingSheetService indexTrainingSheetService;
	private final ShowTrainingSheetService showTrainingSheetService;
	private final StoreTrainingSheetService storeTrainingSheetService;
	private final UpdateTrainingSheetService updateTrainingSheetService;
	private final DeleteTrainingSheetService deleteTrainingSheetService;
	private final ShowFullTrainingSheetService showFullTrainingSheetService;
	private final StoreFullTrainingSheetService storeFullTrainingSheetService;
	private final UpdateFullTrainingSheetService updateFullTrainingSheetService;

	public TrainingSheetController(
			IndexTrainingSheetService indexTrainingSheetService,
			ShowTrainingSheetService showTrainingSheetService,
			StoreTrainingSheetService storeTrainingSheetService,
			UpdateTrainingSheetService updateTrainingSheetService,
			DeleteTrainingSheetService deleteTrainingSheetService,
			ShowFullTrainingSheetService showFullTrainingSheetService,
			StoreFullTrainingSheetService storeFullTrainingSheetService,
			UpdateFullTrainingSheetService updateFullTrainingSheetService
	) {
		this.indexTrainingSheetService = indexTrainingSheetService;
		this.showTrainingSheetService = showTrainingSheetService;
		this.storeTrainingSheetService = storeTrainingSheetService;
		this.updateTrainingSheetService = updateTrainingSheetService;
		this.deleteTrainingSheetService = deleteTrainingSheetService;
		this.showFullTrainingSheetService = showFullTrainingSheetService;
		this.storeFullTrainingSheetService = storeFullTrainingSheetService;
		this.updateFullTrainingSheetService = updateFullTrainingSheetService;
	}

	@GetMapping
	public List<TrainingSheetResponse> index(@RequestParam(required = false) Long studentId) {
		return indexTrainingSheetService.run(studentId);
	}

	@GetMapping("/{id}")
	public TrainingSheetResponse show(@PathVariable Long id) {
		return showTrainingSheetService.run(id);
	}

	@GetMapping("/{id}/full")
	public FullTrainingSheetResponse showFull(@PathVariable Long id) {
		return showFullTrainingSheetService.run(id);
	}

	@PostMapping("/full")
	public ResponseEntity<FullTrainingSheetResponse> storeFull(
		@Valid
		@RequestBody
		FullTrainingSheetRequest fullTrainingSheetRequest
	) {
		FullTrainingSheetResponse created = storeFullTrainingSheetService.run(fullTrainingSheetRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
				.path("/api/training-sheets/{id}/full")
				.buildAndExpand(created.sheet().id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PostMapping
	public ResponseEntity<TrainingSheetResponse> store(
		@Valid
		@RequestBody
		TrainingSheetRequest trainingSheetRequest
	) {
		TrainingSheetResponse created = storeTrainingSheetService.run(trainingSheetRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public TrainingSheetResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		TrainingSheetRequest trainingSheetRequest
	) {
		return updateTrainingSheetService.run(id, trainingSheetRequest);
	}

	@PutMapping("/{id}/full")
	public FullTrainingSheetResponse updateFull(
		@PathVariable Long id,
		@Valid @RequestBody
		FullTrainingSheetRequest fullTrainingSheetRequest
	) {
		return updateFullTrainingSheetService.run(id, fullTrainingSheetRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteTrainingSheetService.run(id);
	}
}
