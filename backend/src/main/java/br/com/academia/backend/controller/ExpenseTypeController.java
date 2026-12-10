package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.ExpenseTypeRequest;
import br.com.academia.backend.dto.resources.ExpenseTypeResponse;
import br.com.academia.backend.service.expensetype.DeleteExpenseTypeService;
import br.com.academia.backend.service.expensetype.IndexExpenseTypeService;
import br.com.academia.backend.service.expensetype.ShowExpenseTypeService;
import br.com.academia.backend.service.expensetype.StoreExpenseTypeService;
import br.com.academia.backend.service.expensetype.UpdateExpenseTypeService;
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
@RequestMapping("/api/expense-types")
public class ExpenseTypeController {

	private final IndexExpenseTypeService indexExpenseTypeService;

	private final ShowExpenseTypeService showExpenseTypeService;

	private final StoreExpenseTypeService storeExpenseTypeService;

	private final UpdateExpenseTypeService updateExpenseTypeService;

	private final DeleteExpenseTypeService deleteExpenseTypeService;

	public ExpenseTypeController(
			IndexExpenseTypeService indexExpenseTypeService,
			ShowExpenseTypeService showExpenseTypeService,
			StoreExpenseTypeService storeExpenseTypeService,
			UpdateExpenseTypeService updateExpenseTypeService,
			DeleteExpenseTypeService deleteExpenseTypeService
		) {
			this.indexExpenseTypeService = indexExpenseTypeService;
			this.showExpenseTypeService = showExpenseTypeService;
			this.storeExpenseTypeService = storeExpenseTypeService;
			this.updateExpenseTypeService = updateExpenseTypeService;
			this.deleteExpenseTypeService = deleteExpenseTypeService;
		}

	@GetMapping
	public List<ExpenseTypeResponse> index() {
		return indexExpenseTypeService.run();
	}

	@GetMapping("/{id}")
	public ExpenseTypeResponse show(@PathVariable Long id) {
		return showExpenseTypeService.run(id);
	}

	@PostMapping
	public ResponseEntity<ExpenseTypeResponse> store(
		@Valid
		@RequestBody
		ExpenseTypeRequest expenseTypeRequest
	) {
		ExpenseTypeResponse created = storeExpenseTypeService.run(expenseTypeRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public ExpenseTypeResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		ExpenseTypeRequest expenseTypeRequest
	) {
		return updateExpenseTypeService.run(id, expenseTypeRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteExpenseTypeService.run(id);
	}
}
