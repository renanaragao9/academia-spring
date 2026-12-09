package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.EquipmentTypeRequest;
import br.com.academia.backend.dto.resources.EquipmentTypeResponse;
import br.com.academia.backend.service.equipmenttype.DeleteEquipmentTypeService;
import br.com.academia.backend.service.equipmenttype.IndexEquipmentTypeService;
import br.com.academia.backend.service.equipmenttype.ShowEquipmentTypeService;
import br.com.academia.backend.service.equipmenttype.StoreEquipmentTypeService;
import br.com.academia.backend.service.equipmenttype.UpdateEquipmentTypeService;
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
@RequestMapping("/api/equipment-types")
public class EquipmentTypeController {

	private final IndexEquipmentTypeService indexEquipmentTypeService;

	private final ShowEquipmentTypeService showEquipmentTypeService;

	private final StoreEquipmentTypeService storeEquipmentTypeService;

	private final UpdateEquipmentTypeService updateEquipmentTypeService;

	private final DeleteEquipmentTypeService deleteEquipmentTypeService;

	public EquipmentTypeController(
			IndexEquipmentTypeService indexEquipmentTypeService,
			ShowEquipmentTypeService showEquipmentTypeService,
			StoreEquipmentTypeService storeEquipmentTypeService,
			UpdateEquipmentTypeService updateEquipmentTypeService,
			DeleteEquipmentTypeService deleteEquipmentTypeService
		) {
			this.indexEquipmentTypeService = indexEquipmentTypeService;
			this.showEquipmentTypeService = showEquipmentTypeService;
			this.storeEquipmentTypeService = storeEquipmentTypeService;
			this.updateEquipmentTypeService = updateEquipmentTypeService;
			this.deleteEquipmentTypeService = deleteEquipmentTypeService;
		}

	@GetMapping
	public List<EquipmentTypeResponse> index() {
		return indexEquipmentTypeService.run();
	}

	@GetMapping("/{id}")
	public EquipmentTypeResponse show(@PathVariable Long id) {
		return showEquipmentTypeService.run(id);
	}

	@PostMapping
	public ResponseEntity<EquipmentTypeResponse> store(
		@Valid
		@RequestBody
		EquipmentTypeRequest equipmentTypeRequest
	) {
		EquipmentTypeResponse created = storeEquipmentTypeService.run(equipmentTypeRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public EquipmentTypeResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		EquipmentTypeRequest equipmentTypeRequest
	) {
		return updateEquipmentTypeService.run(id, equipmentTypeRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteEquipmentTypeService.run(id);
	}
}
