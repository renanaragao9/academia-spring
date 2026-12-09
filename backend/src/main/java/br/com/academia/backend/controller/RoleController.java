package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.RoleRequest;
import br.com.academia.backend.dto.resources.RoleResponse;
import br.com.academia.backend.service.role.DeleteRoleService;
import br.com.academia.backend.service.role.IndexRoleService;
import br.com.academia.backend.service.role.ShowRoleService;
import br.com.academia.backend.service.role.StoreRoleService;
import br.com.academia.backend.service.role.UpdateRoleService;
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
@RequestMapping("/api/roles")
public class RoleController {

	private final IndexRoleService indexRoleService;

	private final ShowRoleService showRoleService;

	private final StoreRoleService storeRoleService;

	private final UpdateRoleService updateRoleService;

	private final DeleteRoleService deleteRoleService;

	public RoleController(
			IndexRoleService indexRoleService,
			ShowRoleService showRoleService,
			StoreRoleService storeRoleService,
			UpdateRoleService updateRoleService,
			DeleteRoleService deleteRoleService
		) {
			this.indexRoleService = indexRoleService;
			this.showRoleService = showRoleService;
			this.storeRoleService = storeRoleService;
			this.updateRoleService = updateRoleService;
			this.deleteRoleService = deleteRoleService;
		}

	@GetMapping
	public List<RoleResponse> index() {
		return indexRoleService.run();
	}

	@GetMapping("/{id}")
	public RoleResponse show(@PathVariable Long id) {
		return showRoleService.run(id);
	}

	@PostMapping
	public ResponseEntity<RoleResponse> store(
		@Valid
		@RequestBody
		RoleRequest roleRequest
	) {
		RoleResponse created = storeRoleService.run(roleRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public RoleResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		RoleRequest roleRequest
	) {
		return updateRoleService.run(id, roleRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteRoleService.run(id);
	}
}
