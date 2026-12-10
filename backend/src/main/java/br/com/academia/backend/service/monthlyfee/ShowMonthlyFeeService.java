package br.com.academia.backend.service.monthlyfee;

import br.com.academia.backend.dto.resources.MonthlyFeeResponse;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.MonthlyFeeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowMonthlyFeeService {

	private final MonthlyFeeRepository monthlyFeeRepository;

	public ShowMonthlyFeeService(MonthlyFeeRepository monthlyFeeRepository) {
		this.monthlyFeeRepository = monthlyFeeRepository;
	}

	@Transactional(readOnly = true)
	public MonthlyFeeResponse run(Long id) {
		return MonthlyFeeResponse.from(find(id));
	}

	public MonthlyFee find(Long id) {
		return monthlyFeeRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("MonthlyFee", id));
	}
}
