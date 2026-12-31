package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.ExerciseRequest;
import br.com.academia.backend.dto.resources.ExerciseResponse;
import br.com.academia.backend.service.exercise.DeleteExerciseService;
import br.com.academia.backend.service.exercise.IndexExerciseService;
import br.com.academia.backend.service.exercise.ShowExerciseService;
import br.com.academia.backend.service.exercise.StoreExerciseService;
import br.com.academia.backend.service.exercise.UpdateExerciseService;
import br.com.academia.backend.dto.resources.CatalogImportResponse;
import br.com.academia.backend.dto.resources.ExerciseCatalogResponse;
import br.com.academia.backend.service.exercise.ImportExerciseCatalogService;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import br.com.academia.backend.service.exercise.ExerciseMediaService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/exercises")
public class ExerciseController {

	private final IndexExerciseService indexExerciseService;

	private final ShowExerciseService showExerciseService;

	private final StoreExerciseService storeExerciseService;

	private final UpdateExerciseService updateExerciseService;

	private final DeleteExerciseService deleteExerciseService;

	private final ImportExerciseCatalogService importExerciseCatalogService;

	private final ExerciseMediaService exerciseMediaService;

	public ExerciseController(
			IndexExerciseService indexExerciseService,
			ShowExerciseService showExerciseService,
			StoreExerciseService storeExerciseService,
			UpdateExerciseService updateExerciseService,
			DeleteExerciseService deleteExerciseService,
			ImportExerciseCatalogService importExerciseCatalogService,
			ExerciseMediaService exerciseMediaService
		) {
			this.exerciseMediaService = exerciseMediaService;
			this.importExerciseCatalogService = importExerciseCatalogService;
			this.indexExerciseService = indexExerciseService;
			this.showExerciseService = showExerciseService;
			this.storeExerciseService = storeExerciseService;
			this.updateExerciseService = updateExerciseService;
			this.deleteExerciseService = deleteExerciseService;
		}

	@GetMapping
	public List<ExerciseResponse> index() {
		return indexExerciseService.run();
	}

	@GetMapping("/{id}")
	public ExerciseResponse show(@PathVariable Long id) {
		return showExerciseService.run(id);
	}

	@GetMapping("/catalog")
	public ExerciseCatalogResponse catalog() {
		return importExerciseCatalogService.preview();
	}

	@GetMapping("/{id}/image")
	public ResponseEntity<byte[]> image(@PathVariable Long id) {
		return media(id, ExerciseMediaKind.IMAGE);
	}

	@GetMapping("/{id}/gif")
	public ResponseEntity<byte[]> gif(@PathVariable Long id) {
		return media(id, ExerciseMediaKind.GIF);
	}

	private ResponseEntity<byte[]> media(Long id, ExerciseMediaKind kind) {
		ExerciseMediaService.Media media = exerciseMediaService.download(id, kind);

		return ResponseEntity.ok().contentType(media.contentType()).body(media.content());
	}

	@PostMapping("/import")
	public CatalogImportResponse importCatalog(@RequestParam(required = false) Long companyId) {
		return importExerciseCatalogService.run(companyId);
	}

	@PostMapping
	public ResponseEntity<ExerciseResponse> store(
		@Valid
		@RequestBody
		ExerciseRequest exerciseRequest
	) {
		ExerciseResponse created = storeExerciseService.run(exerciseRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public ExerciseResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		ExerciseRequest exerciseRequest
	) {
		return updateExerciseService.run(id, exerciseRequest);
	}

	@PutMapping(path = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ExerciseResponse uploadImage(@PathVariable Long id, @RequestPart MultipartFile file) {
		return exerciseMediaService.upload(id, ExerciseMediaKind.IMAGE, file);
	}

	@PutMapping(path = "/{id}/gif", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ExerciseResponse uploadGif(@PathVariable Long id, @RequestPart MultipartFile file) {
		return exerciseMediaService.upload(id, ExerciseMediaKind.GIF, file);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteExerciseService.run(id);
	}
}
