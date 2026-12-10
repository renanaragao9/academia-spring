package br.com.academia.backend.service.monthlyfee;

import java.util.List;

import br.com.academia.backend.dto.resources.MonthlyFeeResponse;
import br.com.academia.backend.repository.MonthlyFeeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexMonthlyFeeService {

	private final MonthlyFeeRepository monthlyFeeRepository;

	public IndexMonthlyFeeService(MonthlyFeeRepository monthlyFeeRepository) {
		this.monthlyFeeRepository = monthlyFeeRepository;
	}

	@Transactional(readOnly = true)
	public List<MonthlyFeeResponse> run() {
		return monthlyFeeRepository.findAll().stream().map(MonthlyFeeResponse::from).toList();
	}
}
