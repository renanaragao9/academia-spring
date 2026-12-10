package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.MonthlyFeeRequest;
import br.com.academia.backend.dto.requests.PayMonthlyFeeRequest;
import br.com.academia.backend.dto.resources.MonthlyFeeResponse;
import br.com.academia.backend.service.monthlyfee.DeleteMonthlyFeeService;
import br.com.academia.backend.service.monthlyfee.IndexMonthlyFeeService;
import br.com.academia.backend.service.monthlyfee.PayMonthlyFeeService;
import br.com.academia.backend.service.monthlyfee.ShowMonthlyFeeService;
import br.com.academia.backend.service.monthlyfee.StoreMonthlyFeeService;
import br.com.academia.backend.service.monthlyfee.UpdateMonthlyFeeService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/monthly-fees")
public class MonthlyFeeController {

	private final IndexMonthlyFeeService indexMonthlyFeeService;

	private final ShowMonthlyFeeService showMonthlyFeeService;

	private final StoreMonthlyFeeService storeMonthlyFeeService;

	private final UpdateMonthlyFeeService updateMonthlyFeeService;

	private final DeleteMonthlyFeeService deleteMonthlyFeeService;

	private final PayMonthlyFeeService payMonthlyFeeService;

	public MonthlyFeeController(
			IndexMonthlyFeeService indexMonthlyFeeService,
			ShowMonthlyFeeService showMonthlyFeeService,
			StoreMonthlyFeeService storeMonthlyFeeService,
			UpdateMonthlyFeeService updateMonthlyFeeService,
			DeleteMonthlyFeeService deleteMonthlyFeeService,
			PayMonthlyFeeService payMonthlyFeeService
		) {
			this.indexMonthlyFeeService = indexMonthlyFeeService;
			this.showMonthlyFeeService = showMonthlyFeeService;
			this.storeMonthlyFeeService = storeMonthlyFeeService;
			this.updateMonthlyFeeService = updateMonthlyFeeService;
			this.deleteMonthlyFeeService = deleteMonthlyFeeService;
			this.payMonthlyFeeService = payMonthlyFeeService;
		}

	@GetMapping
	public List<MonthlyFeeResponse> index(@RequestParam(required = false) Long studentId) {
		return indexMonthlyFeeService.run(studentId);
	}

	@GetMapping("/{id}")
	public MonthlyFeeResponse show(@PathVariable Long id) {
		return showMonthlyFeeService.run(id);
	}

	@PostMapping
	public ResponseEntity<MonthlyFeeResponse> store(
		@Valid
		@RequestBody
		MonthlyFeeRequest monthlyFeeRequest
	) {
		MonthlyFeeResponse created = storeMonthlyFeeService.run(monthlyFeeRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public MonthlyFeeResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		MonthlyFeeRequest monthlyFeeRequest
	) {
		return updateMonthlyFeeService.run(id, monthlyFeeRequest);
	}

	@PostMapping("/{id}/pay")
	public MonthlyFeeResponse pay(
		@PathVariable Long id,
		@Valid @RequestBody(required = false)
		PayMonthlyFeeRequest payMonthlyFeeRequest
	) {
		return payMonthlyFeeService.run(id, payMonthlyFeeRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteMonthlyFeeService.run(id);
	}
}
