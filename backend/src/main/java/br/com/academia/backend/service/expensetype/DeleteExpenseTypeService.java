package br.com.academia.backend.service.expensetype;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteExpenseTypeService {

	private final ShowExpenseTypeService showExpenseTypeService;

	public DeleteExpenseTypeService(ShowExpenseTypeService showExpenseTypeService) {
		this.showExpenseTypeService = showExpenseTypeService;
	}

	@Transactional
	public void run(Long id) {
		showExpenseTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
