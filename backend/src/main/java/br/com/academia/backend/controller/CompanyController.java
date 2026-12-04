package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.CompanyRequest;
import br.com.academia.backend.dto.resources.CompanyResponse;
import br.com.academia.backend.service.company.DeleteCompanyService;
import br.com.academia.backend.service.company.IndexCompanyService;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.company.StoreCompanyService;
import br.com.academia.backend.service.company.UpdateCompanyService;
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
@RequestMapping("/api/companies")
public class CompanyController {

	private final IndexCompanyService indexCompanyService;

	private final ShowCompanyService showCompanyService;

	private final StoreCompanyService storeCompanyService;

	private final UpdateCompanyService updateCompanyService;

	private final DeleteCompanyService deleteCompanyService;

	public CompanyController(
			IndexCompanyService indexCompanyService,
			ShowCompanyService showCompanyService,
			StoreCompanyService storeCompanyService,
			UpdateCompanyService updateCompanyService,
			DeleteCompanyService deleteCompanyService
		) {
			this.indexCompanyService = indexCompanyService;
			this.showCompanyService = showCompanyService;
			this.storeCompanyService = storeCompanyService;
			this.updateCompanyService = updateCompanyService;
			this.deleteCompanyService = deleteCompanyService;
		}

	@GetMapping
	public List<CompanyResponse> index() {
		return indexCompanyService.run();
	}

	@GetMapping("/{id}")
	public CompanyResponse show(@PathVariable Long id) {
		return showCompanyService.run(id);
	}

	@PostMapping
	public ResponseEntity<CompanyResponse> store(
		@Valid
		@RequestBody
		CompanyRequest companyRequest
	) {
		CompanyResponse created = storeCompanyService.run(companyRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public CompanyResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		CompanyRequest companyRequest
	) {
		return updateCompanyService.run(id, companyRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteCompanyService.run(id);
	}
}
