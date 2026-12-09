package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.MuscleGroupRequest;
import br.com.academia.backend.dto.resources.MuscleGroupResponse;
import br.com.academia.backend.service.musclegroup.DeleteMuscleGroupService;
import br.com.academia.backend.service.musclegroup.IndexMuscleGroupService;
import br.com.academia.backend.service.musclegroup.ShowMuscleGroupService;
import br.com.academia.backend.service.musclegroup.StoreMuscleGroupService;
import br.com.academia.backend.service.musclegroup.UpdateMuscleGroupService;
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
@RequestMapping("/api/muscle-groups")
public class MuscleGroupController {

	private final IndexMuscleGroupService indexMuscleGroupService;

	private final ShowMuscleGroupService showMuscleGroupService;

	private final StoreMuscleGroupService storeMuscleGroupService;

	private final UpdateMuscleGroupService updateMuscleGroupService;

	private final DeleteMuscleGroupService deleteMuscleGroupService;

	public MuscleGroupController(
			IndexMuscleGroupService indexMuscleGroupService,
			ShowMuscleGroupService showMuscleGroupService,
			StoreMuscleGroupService storeMuscleGroupService,
			UpdateMuscleGroupService updateMuscleGroupService,
			DeleteMuscleGroupService deleteMuscleGroupService
		) {
			this.indexMuscleGroupService = indexMuscleGroupService;
			this.showMuscleGroupService = showMuscleGroupService;
			this.storeMuscleGroupService = storeMuscleGroupService;
			this.updateMuscleGroupService = updateMuscleGroupService;
			this.deleteMuscleGroupService = deleteMuscleGroupService;
		}

	@GetMapping
	public List<MuscleGroupResponse> index() {
		return indexMuscleGroupService.run();
	}

	@GetMapping("/{id}")
	public MuscleGroupResponse show(@PathVariable Long id) {
		return showMuscleGroupService.run(id);
	}

	@PostMapping
	public ResponseEntity<MuscleGroupResponse> store(
		@Valid
		@RequestBody
		MuscleGroupRequest muscleGroupRequest
	) {
		MuscleGroupResponse created = storeMuscleGroupService.run(muscleGroupRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public MuscleGroupResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		MuscleGroupRequest muscleGroupRequest
	) {
		return updateMuscleGroupService.run(id, muscleGroupRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteMuscleGroupService.run(id);
	}
}
