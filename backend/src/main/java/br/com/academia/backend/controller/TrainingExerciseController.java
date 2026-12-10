package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.TrainingExerciseRequest;
import br.com.academia.backend.dto.resources.TrainingExerciseResponse;
import br.com.academia.backend.service.trainingexercise.DeleteTrainingExerciseService;
import br.com.academia.backend.service.trainingexercise.IndexTrainingExerciseService;
import br.com.academia.backend.service.trainingexercise.ShowTrainingExerciseService;
import br.com.academia.backend.service.trainingexercise.StoreTrainingExerciseService;
import br.com.academia.backend.service.trainingexercise.UpdateTrainingExerciseService;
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
@RequestMapping("/api/training-exercises")
public class TrainingExerciseController {

	private final IndexTrainingExerciseService indexTrainingExerciseService;

	private final ShowTrainingExerciseService showTrainingExerciseService;

	private final StoreTrainingExerciseService storeTrainingExerciseService;

	private final UpdateTrainingExerciseService updateTrainingExerciseService;

	private final DeleteTrainingExerciseService deleteTrainingExerciseService;

	public TrainingExerciseController(
			IndexTrainingExerciseService indexTrainingExerciseService,
			ShowTrainingExerciseService showTrainingExerciseService,
			StoreTrainingExerciseService storeTrainingExerciseService,
			UpdateTrainingExerciseService updateTrainingExerciseService,
			DeleteTrainingExerciseService deleteTrainingExerciseService
		) {
			this.indexTrainingExerciseService = indexTrainingExerciseService;
			this.showTrainingExerciseService = showTrainingExerciseService;
			this.storeTrainingExerciseService = storeTrainingExerciseService;
			this.updateTrainingExerciseService = updateTrainingExerciseService;
			this.deleteTrainingExerciseService = deleteTrainingExerciseService;
		}

	@GetMapping
	public List<TrainingExerciseResponse> index() {
		return indexTrainingExerciseService.run();
	}

	@GetMapping("/{id}")
	public TrainingExerciseResponse show(@PathVariable Long id) {
		return showTrainingExerciseService.run(id);
	}

	@PostMapping
	public ResponseEntity<TrainingExerciseResponse> store(
		@Valid
		@RequestBody
		TrainingExerciseRequest trainingExerciseRequest
	) {
		TrainingExerciseResponse created = storeTrainingExerciseService.run(trainingExerciseRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public TrainingExerciseResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		TrainingExerciseRequest trainingExerciseRequest
	) {
		return updateTrainingExerciseService.run(id, trainingExerciseRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteTrainingExerciseService.run(id);
	}
}
