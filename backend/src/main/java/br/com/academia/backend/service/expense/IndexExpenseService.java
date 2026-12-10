package br.com.academia.backend.service.expense;

import java.util.List;

import br.com.academia.backend.dto.resources.ExpenseResponse;
import br.com.academia.backend.repository.ExpenseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexExpenseService {

	private final ExpenseRepository expenseRepository;

	public IndexExpenseService(ExpenseRepository expenseRepository) {
		this.expenseRepository = expenseRepository;
	}

	@Transactional(readOnly = true)
	public List<ExpenseResponse> run() {
		return expenseRepository.findAll().stream().map(ExpenseResponse::from).toList();
	}
}
