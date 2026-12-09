package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.PermissionRequest;
import br.com.academia.backend.dto.resources.PermissionResponse;
import br.com.academia.backend.service.permission.DeletePermissionService;
import br.com.academia.backend.service.permission.IndexPermissionService;
import br.com.academia.backend.service.permission.ShowPermissionService;
import br.com.academia.backend.service.permission.StorePermissionService;
import br.com.academia.backend.service.permission.UpdatePermissionService;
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
@RequestMapping("/api/permissions")
public class PermissionController {

	private final IndexPermissionService indexPermissionService;

	private final ShowPermissionService showPermissionService;

	private final StorePermissionService storePermissionService;

	private final UpdatePermissionService updatePermissionService;

	private final DeletePermissionService deletePermissionService;

	public PermissionController(
			IndexPermissionService indexPermissionService,
			ShowPermissionService showPermissionService,
			StorePermissionService storePermissionService,
			UpdatePermissionService updatePermissionService,
			DeletePermissionService deletePermissionService
		) {
			this.indexPermissionService = indexPermissionService;
			this.showPermissionService = showPermissionService;
			this.storePermissionService = storePermissionService;
			this.updatePermissionService = updatePermissionService;
			this.deletePermissionService = deletePermissionService;
		}

	@GetMapping
	public List<PermissionResponse> index() {
		return indexPermissionService.run();
	}

	@GetMapping("/{id}")
	public PermissionResponse show(@PathVariable Long id) {
		return showPermissionService.run(id);
	}

	@PostMapping
	public ResponseEntity<PermissionResponse> store(
		@Valid
		@RequestBody
		PermissionRequest permissionRequest
	) {
		PermissionResponse created = storePermissionService.run(permissionRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public PermissionResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		PermissionRequest permissionRequest
	) {
		return updatePermissionService.run(id, permissionRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deletePermissionService.run(id);
	}
}
