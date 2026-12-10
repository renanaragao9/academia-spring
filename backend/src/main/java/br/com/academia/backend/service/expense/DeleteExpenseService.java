package br.com.academia.backend.service.expense;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteExpenseService {

	private final ShowExpenseService showExpenseService;

	public DeleteExpenseService(ShowExpenseService showExpenseService) {
		this.showExpenseService = showExpenseService;
	}

	@Transactional
	public void run(Long id) {
		showExpenseService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
