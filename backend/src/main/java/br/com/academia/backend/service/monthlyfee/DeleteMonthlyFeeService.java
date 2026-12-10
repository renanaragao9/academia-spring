package br.com.academia.backend.service.monthlyfee;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteMonthlyFeeService {

	private final ShowMonthlyFeeService showMonthlyFeeService;

	public DeleteMonthlyFeeService(ShowMonthlyFeeService showMonthlyFeeService) {
		this.showMonthlyFeeService = showMonthlyFeeService;
	}

	@Transactional
	public void run(Long id) {
		showMonthlyFeeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
