package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.PaymentTypeRequest;
import br.com.academia.backend.dto.resources.PaymentTypeResponse;
import br.com.academia.backend.service.paymenttype.DeletePaymentTypeService;
import br.com.academia.backend.service.paymenttype.IndexPaymentTypeService;
import br.com.academia.backend.service.paymenttype.ShowPaymentTypeService;
import br.com.academia.backend.service.paymenttype.StorePaymentTypeService;
import br.com.academia.backend.service.paymenttype.UpdatePaymentTypeService;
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
@RequestMapping("/api/payment-types")
public class PaymentTypeController {

	private final IndexPaymentTypeService indexPaymentTypeService;

	private final ShowPaymentTypeService showPaymentTypeService;

	private final StorePaymentTypeService storePaymentTypeService;

	private final UpdatePaymentTypeService updatePaymentTypeService;

	private final DeletePaymentTypeService deletePaymentTypeService;

	public PaymentTypeController(
			IndexPaymentTypeService indexPaymentTypeService,
			ShowPaymentTypeService showPaymentTypeService,
			StorePaymentTypeService storePaymentTypeService,
			UpdatePaymentTypeService updatePaymentTypeService,
			DeletePaymentTypeService deletePaymentTypeService
		) {
			this.indexPaymentTypeService = indexPaymentTypeService;
			this.showPaymentTypeService = showPaymentTypeService;
			this.storePaymentTypeService = storePaymentTypeService;
			this.updatePaymentTypeService = updatePaymentTypeService;
			this.deletePaymentTypeService = deletePaymentTypeService;
		}

	@GetMapping
	public List<PaymentTypeResponse> index() {
		return indexPaymentTypeService.run();
	}

	@GetMapping("/{id}")
	public PaymentTypeResponse show(@PathVariable Long id) {
		return showPaymentTypeService.run(id);
	}

	@PostMapping
	public ResponseEntity<PaymentTypeResponse> store(
		@Valid
		@RequestBody
		PaymentTypeRequest paymentTypeRequest
	) {
		PaymentTypeResponse created = storePaymentTypeService.run(paymentTypeRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public PaymentTypeResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		PaymentTypeRequest paymentTypeRequest
	) {
		return updatePaymentTypeService.run(id, paymentTypeRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deletePaymentTypeService.run(id);
	}
}
