package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.PlanTypeRequest;
import br.com.academia.backend.dto.resources.PlanTypeResponse;
import br.com.academia.backend.service.plantype.DeletePlanTypeService;
import br.com.academia.backend.service.plantype.IndexPlanTypeService;
import br.com.academia.backend.service.plantype.ShowPlanTypeService;
import br.com.academia.backend.service.plantype.StorePlanTypeService;
import br.com.academia.backend.service.plantype.UpdatePlanTypeService;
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
@RequestMapping("/api/plan-types")
public class PlanTypeController {

	private final IndexPlanTypeService indexPlanTypeService;

	private final ShowPlanTypeService showPlanTypeService;

	private final StorePlanTypeService storePlanTypeService;

	private final UpdatePlanTypeService updatePlanTypeService;

	private final DeletePlanTypeService deletePlanTypeService;

	public PlanTypeController(
			IndexPlanTypeService indexPlanTypeService,
			ShowPlanTypeService showPlanTypeService,
			StorePlanTypeService storePlanTypeService,
			UpdatePlanTypeService updatePlanTypeService,
			DeletePlanTypeService deletePlanTypeService
		) {
			this.indexPlanTypeService = indexPlanTypeService;
			this.showPlanTypeService = showPlanTypeService;
			this.storePlanTypeService = storePlanTypeService;
			this.updatePlanTypeService = updatePlanTypeService;
			this.deletePlanTypeService = deletePlanTypeService;
		}

	@GetMapping
	public List<PlanTypeResponse> index() {
		return indexPlanTypeService.run();
	}

	@GetMapping("/{id}")
	public PlanTypeResponse show(@PathVariable Long id) {
		return showPlanTypeService.run(id);
	}

	@PostMapping
	public ResponseEntity<PlanTypeResponse> store(
		@Valid
		@RequestBody
		PlanTypeRequest planTypeRequest
	) {
		PlanTypeResponse created = storePlanTypeService.run(planTypeRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public PlanTypeResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		PlanTypeRequest planTypeRequest
	) {
		return updatePlanTypeService.run(id, planTypeRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deletePlanTypeService.run(id);
	}
}
