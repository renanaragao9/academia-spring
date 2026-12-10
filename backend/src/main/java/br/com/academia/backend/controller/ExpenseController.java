package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.ExpenseRequest;
import br.com.academia.backend.dto.resources.ExpenseResponse;
import br.com.academia.backend.service.expense.DeleteExpenseService;
import br.com.academia.backend.service.expense.IndexExpenseService;
import br.com.academia.backend.service.expense.ShowExpenseService;
import br.com.academia.backend.service.expense.StoreExpenseService;
import br.com.academia.backend.service.expense.UpdateExpenseService;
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
@RequestMapping("/api/expenses")
public class ExpenseController {

	private final IndexExpenseService indexExpenseService;

	private final ShowExpenseService showExpenseService;

	private final StoreExpenseService storeExpenseService;

	private final UpdateExpenseService updateExpenseService;

	private final DeleteExpenseService deleteExpenseService;

	public ExpenseController(
			IndexExpenseService indexExpenseService,
			ShowExpenseService showExpenseService,
			StoreExpenseService storeExpenseService,
			UpdateExpenseService updateExpenseService,
			DeleteExpenseService deleteExpenseService
		) {
			this.indexExpenseService = indexExpenseService;
			this.showExpenseService = showExpenseService;
			this.storeExpenseService = storeExpenseService;
			this.updateExpenseService = updateExpenseService;
			this.deleteExpenseService = deleteExpenseService;
		}

	@GetMapping
	public List<ExpenseResponse> index() {
		return indexExpenseService.run();
	}

	@GetMapping("/{id}")
	public ExpenseResponse show(@PathVariable Long id) {
		return showExpenseService.run(id);
	}

	@PostMapping
	public ResponseEntity<ExpenseResponse> store(
		@Valid
		@RequestBody
		ExpenseRequest expenseRequest
	) {
		ExpenseResponse created = storeExpenseService.run(expenseRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public ExpenseResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		ExpenseRequest expenseRequest
	) {
		return updateExpenseService.run(id, expenseRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteExpenseService.run(id);
	}
}
