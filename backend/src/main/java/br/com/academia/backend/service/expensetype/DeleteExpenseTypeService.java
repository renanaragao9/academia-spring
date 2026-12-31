package br.com.academia.backend.service.expensetype;

import java.time.LocalDateTime;

import br.com.academia.backend.repository.ExpenseRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DeleteExpenseTypeService {

	private final ShowExpenseTypeService showExpenseTypeService;

	private final ExpenseRepository expenseRepository;

	public DeleteExpenseTypeService(
			ShowExpenseTypeService showExpenseTypeService,
			ExpenseRepository expenseRepository
	) {
		this.showExpenseTypeService = showExpenseTypeService;
		this.expenseRepository = expenseRepository;
	}

	@Transactional
	public void run(Long id) {
		if (expenseRepository.existsByExpenseTypeId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Tipo usado em despesas. Desative em vez de apagar.");
		}
		showExpenseTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
