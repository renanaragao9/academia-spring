package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.AssessmentItemRequest;
import br.com.academia.backend.dto.resources.AssessmentItemResponse;
import br.com.academia.backend.service.assessmentitem.DeleteAssessmentItemService;
import br.com.academia.backend.service.assessmentitem.IndexAssessmentItemService;
import br.com.academia.backend.service.assessmentitem.ShowAssessmentItemService;
import br.com.academia.backend.service.assessmentitem.StoreAssessmentItemService;
import br.com.academia.backend.service.assessmentitem.UpdateAssessmentItemService;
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
@RequestMapping("/api/assessment-items")
public class AssessmentItemController {

	private final IndexAssessmentItemService indexAssessmentItemService;

	private final ShowAssessmentItemService showAssessmentItemService;

	private final StoreAssessmentItemService storeAssessmentItemService;

	private final UpdateAssessmentItemService updateAssessmentItemService;

	private final DeleteAssessmentItemService deleteAssessmentItemService;

	public AssessmentItemController(
			IndexAssessmentItemService indexAssessmentItemService,
			ShowAssessmentItemService showAssessmentItemService,
			StoreAssessmentItemService storeAssessmentItemService,
			UpdateAssessmentItemService updateAssessmentItemService,
			DeleteAssessmentItemService deleteAssessmentItemService
		) {
			this.indexAssessmentItemService = indexAssessmentItemService;
			this.showAssessmentItemService = showAssessmentItemService;
			this.storeAssessmentItemService = storeAssessmentItemService;
			this.updateAssessmentItemService = updateAssessmentItemService;
			this.deleteAssessmentItemService = deleteAssessmentItemService;
		}

	@GetMapping
	public List<AssessmentItemResponse> index(@RequestParam(required = false) Long assessmentId) {
		return indexAssessmentItemService.run(assessmentId);
	}

	@GetMapping("/{id}")
	public AssessmentItemResponse show(@PathVariable Long id) {
		return showAssessmentItemService.run(id);
	}

	@PostMapping
	public ResponseEntity<AssessmentItemResponse> store(
		@Valid
		@RequestBody
		AssessmentItemRequest assessmentItemRequest
	) {
		AssessmentItemResponse created = storeAssessmentItemService.run(assessmentItemRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public AssessmentItemResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		AssessmentItemRequest assessmentItemRequest
	) {
		return updateAssessmentItemService.run(id, assessmentItemRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteAssessmentItemService.run(id);
	}
}
