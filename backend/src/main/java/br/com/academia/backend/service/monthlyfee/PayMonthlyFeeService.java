package br.com.academia.backend.service.monthlyfee;


import br.com.academia.backend.dto.requests.PayMonthlyFeeRequest;
import br.com.academia.backend.dto.resources.MonthlyFeeResponse;
import br.com.academia.backend.entity.MonthlyFee;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PayMonthlyFeeService {

	private final ShowMonthlyFeeService showMonthlyFeeService;

	public PayMonthlyFeeService(ShowMonthlyFeeService showMonthlyFeeService) {
		this.showMonthlyFeeService = showMonthlyFeeService;
	}

	@Transactional
	public MonthlyFeeResponse run(Long id, PayMonthlyFeeRequest payMonthlyFeeRequest) {
		MonthlyFee monthlyFee = showMonthlyFeeService.find(id);

		if ("paid".equals(monthlyFee.getStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Mensalidade já está paga.");
		}

		if ("canceled".equals(monthlyFee.getStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Mensalidade cancelada não pode ser paga.");
		}

		UpdateMonthlyFeeService.registerPayment(
				monthlyFee,
				payMonthlyFeeRequest == null ? null : payMonthlyFeeRequest.datePayment(),
				payMonthlyFeeRequest == null ? null : payMonthlyFeeRequest.amountPaid());

		return MonthlyFeeResponse.from(monthlyFee);
	}
}
