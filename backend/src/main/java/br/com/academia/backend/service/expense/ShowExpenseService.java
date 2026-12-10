package br.com.academia.backend.service.expense;

import br.com.academia.backend.dto.resources.ExpenseResponse;
import br.com.academia.backend.entity.Expense;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ExpenseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowExpenseService {

	private final ExpenseRepository expenseRepository;

	public ShowExpenseService(ExpenseRepository expenseRepository) {
		this.expenseRepository = expenseRepository;
	}

	@Transactional(readOnly = true)
	public ExpenseResponse run(Long id) {
		return ExpenseResponse.from(find(id));
	}

	public Expense find(Long id) {
		return expenseRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Expense", id));
	}
}
