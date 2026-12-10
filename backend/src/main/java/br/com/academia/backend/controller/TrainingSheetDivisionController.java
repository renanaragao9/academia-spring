package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.TrainingSheetDivisionRequest;
import br.com.academia.backend.dto.resources.TrainingSheetDivisionResponse;
import br.com.academia.backend.service.trainingsheetdivision.DeleteTrainingSheetDivisionService;
import br.com.academia.backend.service.trainingsheetdivision.IndexTrainingSheetDivisionService;
import br.com.academia.backend.service.trainingsheetdivision.ShowTrainingSheetDivisionService;
import br.com.academia.backend.service.trainingsheetdivision.StoreTrainingSheetDivisionService;
import br.com.academia.backend.service.trainingsheetdivision.UpdateTrainingSheetDivisionService;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/training-sheet-divisions")
public class TrainingSheetDivisionController {

	private final IndexTrainingSheetDivisionService indexTrainingSheetDivisionService;

	private final ShowTrainingSheetDivisionService showTrainingSheetDivisionService;

	private final StoreTrainingSheetDivisionService storeTrainingSheetDivisionService;

	private final UpdateTrainingSheetDivisionService updateTrainingSheetDivisionService;

	private final DeleteTrainingSheetDivisionService deleteTrainingSheetDivisionService;

	public TrainingSheetDivisionController(
			IndexTrainingSheetDivisionService indexTrainingSheetDivisionService,
			ShowTrainingSheetDivisionService showTrainingSheetDivisionService,
			StoreTrainingSheetDivisionService storeTrainingSheetDivisionService,
			UpdateTrainingSheetDivisionService updateTrainingSheetDivisionService,
			DeleteTrainingSheetDivisionService deleteTrainingSheetDivisionService
		) {
			this.indexTrainingSheetDivisionService = indexTrainingSheetDivisionService;
			this.showTrainingSheetDivisionService = showTrainingSheetDivisionService;
			this.storeTrainingSheetDivisionService = storeTrainingSheetDivisionService;
			this.updateTrainingSheetDivisionService = updateTrainingSheetDivisionService;
			this.deleteTrainingSheetDivisionService = deleteTrainingSheetDivisionService;
		}

	@GetMapping
	public List<TrainingSheetDivisionResponse> index() {
		return indexTrainingSheetDivisionService.run();
	}

	@GetMapping("/{id}")
	public TrainingSheetDivisionResponse show(@PathVariable Long id) {
		return showTrainingSheetDivisionService.run(id);
	}

	@PostMapping
	public ResponseEntity<TrainingSheetDivisionResponse> store(
		@Valid
		@RequestBody
		TrainingSheetDivisionRequest trainingSheetDivisionRequest
	) {
		TrainingSheetDivisionResponse created = storeTrainingSheetDivisionService.run(trainingSheetDivisionRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public TrainingSheetDivisionResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		TrainingSheetDivisionRequest trainingSheetDivisionRequest
	) {
		return updateTrainingSheetDivisionService.run(id, trainingSheetDivisionRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteTrainingSheetDivisionService.run(id);
	}
}
