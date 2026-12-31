package br.com.academia.backend.service.paymenttype;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.MonthlyFeeRepository;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeletePaymentTypeService {

	private final ShowPaymentTypeService showPaymentTypeService;
	private final MonthlyFeeRepository monthlyFeeRepository;

	public DeletePaymentTypeService(
			ShowPaymentTypeService showPaymentTypeService,
			MonthlyFeeRepository monthlyFeeRepository
	) {
		this.showPaymentTypeService = showPaymentTypeService;
		this.monthlyFeeRepository = monthlyFeeRepository;
	}

	@Transactional
	public void run(Long id) {
		if (monthlyFeeRepository.existsByPaymentTypeId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Forma de pagamento usada em mensalidades. Desative em vez de apagar.");
		}
		showPaymentTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
