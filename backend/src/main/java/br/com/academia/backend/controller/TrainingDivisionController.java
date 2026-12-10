package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.TrainingDivisionRequest;
import br.com.academia.backend.dto.resources.TrainingDivisionResponse;
import br.com.academia.backend.service.trainingdivision.DeleteTrainingDivisionService;
import br.com.academia.backend.service.trainingdivision.IndexTrainingDivisionService;
import br.com.academia.backend.service.trainingdivision.ShowTrainingDivisionService;
import br.com.academia.backend.service.trainingdivision.StoreTrainingDivisionService;
import br.com.academia.backend.service.trainingdivision.UpdateTrainingDivisionService;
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
@RequestMapping("/api/training-divisions")
public class TrainingDivisionController {

	private final IndexTrainingDivisionService indexTrainingDivisionService;

	private final ShowTrainingDivisionService showTrainingDivisionService;

	private final StoreTrainingDivisionService storeTrainingDivisionService;

	private final UpdateTrainingDivisionService updateTrainingDivisionService;

	private final DeleteTrainingDivisionService deleteTrainingDivisionService;

	public TrainingDivisionController(
			IndexTrainingDivisionService indexTrainingDivisionService,
			ShowTrainingDivisionService showTrainingDivisionService,
			StoreTrainingDivisionService storeTrainingDivisionService,
			UpdateTrainingDivisionService updateTrainingDivisionService,
			DeleteTrainingDivisionService deleteTrainingDivisionService
		) {
			this.indexTrainingDivisionService = indexTrainingDivisionService;
			this.showTrainingDivisionService = showTrainingDivisionService;
			this.storeTrainingDivisionService = storeTrainingDivisionService;
			this.updateTrainingDivisionService = updateTrainingDivisionService;
			this.deleteTrainingDivisionService = deleteTrainingDivisionService;
		}

	@GetMapping
	public List<TrainingDivisionResponse> index() {
		return indexTrainingDivisionService.run();
	}

	@GetMapping("/{id}")
	public TrainingDivisionResponse show(@PathVariable Long id) {
		return showTrainingDivisionService.run(id);
	}

	@PostMapping
	public ResponseEntity<TrainingDivisionResponse> store(
		@Valid
		@RequestBody
		TrainingDivisionRequest trainingDivisionRequest
	) {
		TrainingDivisionResponse created = storeTrainingDivisionService.run(trainingDivisionRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public TrainingDivisionResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		TrainingDivisionRequest trainingDivisionRequest
	) {
		return updateTrainingDivisionService.run(id, trainingDivisionRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteTrainingDivisionService.run(id);
	}
}
