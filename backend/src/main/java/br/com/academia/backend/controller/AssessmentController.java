package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.AssessmentRequest;
import br.com.academia.backend.dto.resources.AssessmentResponse;
import br.com.academia.backend.service.assessment.DeleteAssessmentService;
import br.com.academia.backend.service.assessment.IndexAssessmentService;
import br.com.academia.backend.service.assessment.ShowAssessmentService;
import br.com.academia.backend.service.assessment.StoreAssessmentService;
import br.com.academia.backend.service.assessment.UpdateAssessmentService;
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
@RequestMapping("/api/assessments")
public class AssessmentController {

	private final IndexAssessmentService indexAssessmentService;

	private final ShowAssessmentService showAssessmentService;

	private final StoreAssessmentService storeAssessmentService;

	private final UpdateAssessmentService updateAssessmentService;

	private final DeleteAssessmentService deleteAssessmentService;

	public AssessmentController(
			IndexAssessmentService indexAssessmentService,
			ShowAssessmentService showAssessmentService,
			StoreAssessmentService storeAssessmentService,
			UpdateAssessmentService updateAssessmentService,
			DeleteAssessmentService deleteAssessmentService
		) {
			this.indexAssessmentService = indexAssessmentService;
			this.showAssessmentService = showAssessmentService;
			this.storeAssessmentService = storeAssessmentService;
			this.updateAssessmentService = updateAssessmentService;
			this.deleteAssessmentService = deleteAssessmentService;
		}

	@GetMapping
	public List<AssessmentResponse> index() {
		return indexAssessmentService.run();
	}

	@GetMapping("/{id}")
	public AssessmentResponse show(@PathVariable Long id) {
		return showAssessmentService.run(id);
	}

	@PostMapping
	public ResponseEntity<AssessmentResponse> store(
		@Valid
		@RequestBody
		AssessmentRequest assessmentRequest
	) {
		AssessmentResponse created = storeAssessmentService.run(assessmentRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public AssessmentResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		AssessmentRequest assessmentRequest
	) {
		return updateAssessmentService.run(id, assessmentRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteAssessmentService.run(id);
	}
}
