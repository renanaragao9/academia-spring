package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.ConfigurationRequest;
import br.com.academia.backend.dto.resources.ConfigurationResponse;
import br.com.academia.backend.service.configuration.DeleteConfigurationService;
import br.com.academia.backend.service.configuration.IndexConfigurationService;
import br.com.academia.backend.service.configuration.ShowConfigurationService;
import br.com.academia.backend.service.configuration.StoreConfigurationService;
import br.com.academia.backend.service.configuration.UpdateConfigurationService;
import br.com.academia.backend.dto.resources.AuthResponse.AuthCompany;
import br.com.academia.backend.service.company.CompanyPhotoService;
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
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/configurations")
public class ConfigurationController {

	private final IndexConfigurationService indexConfigurationService;

	private final ShowConfigurationService showConfigurationService;

	private final StoreConfigurationService storeConfigurationService;

	private final UpdateConfigurationService updateConfigurationService;

	private final DeleteConfigurationService deleteConfigurationService;

	private final CompanyPhotoService companyPhotoService;

	public ConfigurationController(
			IndexConfigurationService indexConfigurationService,
			ShowConfigurationService showConfigurationService,
			StoreConfigurationService storeConfigurationService,
			UpdateConfigurationService updateConfigurationService,
			DeleteConfigurationService deleteConfigurationService,
			CompanyPhotoService companyPhotoService
		) {
			this.indexConfigurationService = indexConfigurationService;
			this.showConfigurationService = showConfigurationService;
			this.storeConfigurationService = storeConfigurationService;
			this.updateConfigurationService = updateConfigurationService;
			this.deleteConfigurationService = deleteConfigurationService;
			this.companyPhotoService = companyPhotoService;
		}

	@GetMapping
	public List<ConfigurationResponse> index() {
		return indexConfigurationService.run();
	}

	@GetMapping("/{id}")
	public ConfigurationResponse show(@PathVariable Long id) {
		return showConfigurationService.run(id);
	}

	@PostMapping
	public ResponseEntity<ConfigurationResponse> store(
		@Valid
		@RequestBody
		ConfigurationRequest configurationRequest
	) {
		ConfigurationResponse created = storeConfigurationService.run(configurationRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public ConfigurationResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		ConfigurationRequest configurationRequest
	) {
		return updateConfigurationService.run(id, configurationRequest);
	}

	@PutMapping(path = "/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public AuthCompany uploadPhoto(@RequestPart MultipartFile file) {
		return companyPhotoService.upload(file);
	}

	@DeleteMapping("/photo")
	public AuthCompany deletePhoto() {
		return companyPhotoService.delete();
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteConfigurationService.run(id);
	}
}
