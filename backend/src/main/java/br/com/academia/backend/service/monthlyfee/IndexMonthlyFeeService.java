package br.com.academia.backend.service.monthlyfee;

import java.util.List;

import br.com.academia.backend.dto.resources.MonthlyFeeResponse;
import br.com.academia.backend.entity.MonthlyFee;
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
	public List<MonthlyFeeResponse> run(Long studentId) {
		List<MonthlyFee> monthlyFees = studentId == null
				? monthlyFeeRepository.findAll()
				: monthlyFeeRepository.findByStudentId(studentId);

		return monthlyFees.stream().map(MonthlyFeeResponse::from).toList();
	}
}
