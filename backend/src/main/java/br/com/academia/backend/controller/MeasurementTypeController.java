package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.MeasurementTypeRequest;
import br.com.academia.backend.dto.resources.MeasurementTypeResponse;
import br.com.academia.backend.service.measurementtype.DeleteMeasurementTypeService;
import br.com.academia.backend.service.measurementtype.IndexMeasurementTypeService;
import br.com.academia.backend.service.measurementtype.ShowMeasurementTypeService;
import br.com.academia.backend.service.measurementtype.StoreMeasurementTypeService;
import br.com.academia.backend.service.measurementtype.UpdateMeasurementTypeService;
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
@RequestMapping("/api/measurement-types")
public class MeasurementTypeController {

	private final IndexMeasurementTypeService indexMeasurementTypeService;

	private final ShowMeasurementTypeService showMeasurementTypeService;

	private final StoreMeasurementTypeService storeMeasurementTypeService;

	private final UpdateMeasurementTypeService updateMeasurementTypeService;

	private final DeleteMeasurementTypeService deleteMeasurementTypeService;

	public MeasurementTypeController(
			IndexMeasurementTypeService indexMeasurementTypeService,
			ShowMeasurementTypeService showMeasurementTypeService,
			StoreMeasurementTypeService storeMeasurementTypeService,
			UpdateMeasurementTypeService updateMeasurementTypeService,
			DeleteMeasurementTypeService deleteMeasurementTypeService
		) {
			this.indexMeasurementTypeService = indexMeasurementTypeService;
			this.showMeasurementTypeService = showMeasurementTypeService;
			this.storeMeasurementTypeService = storeMeasurementTypeService;
			this.updateMeasurementTypeService = updateMeasurementTypeService;
			this.deleteMeasurementTypeService = deleteMeasurementTypeService;
		}

	@GetMapping
	public List<MeasurementTypeResponse> index() {
		return indexMeasurementTypeService.run();
	}

	@GetMapping("/{id}")
	public MeasurementTypeResponse show(@PathVariable Long id) {
		return showMeasurementTypeService.run(id);
	}

	@PostMapping
	public ResponseEntity<MeasurementTypeResponse> store(
		@Valid
		@RequestBody
		MeasurementTypeRequest measurementTypeRequest
	) {
		MeasurementTypeResponse created = storeMeasurementTypeService.run(measurementTypeRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public MeasurementTypeResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		MeasurementTypeRequest measurementTypeRequest
	) {
		return updateMeasurementTypeService.run(id, measurementTypeRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteMeasurementTypeService.run(id);
	}
}
