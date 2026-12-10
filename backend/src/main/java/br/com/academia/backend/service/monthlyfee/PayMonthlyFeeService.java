package br.com.academia.backend.service.monthlyfee;

import java.time.LocalDate;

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

		LocalDate datePayment = payMonthlyFeeRequest == null || payMonthlyFeeRequest.datePayment() == null
				? LocalDate.now()
				: payMonthlyFeeRequest.datePayment();

		monthlyFee.setDatePayment(datePayment);
		monthlyFee.setAmountPaid(payMonthlyFeeRequest == null || payMonthlyFeeRequest.amountPaid() == null
				? UpdateMonthlyFeeService.netAmount(monthlyFee)
				: payMonthlyFeeRequest.amountPaid());

		monthlyFee.setStatus("paid");

		return MonthlyFeeResponse.from(monthlyFee);
	}
}
