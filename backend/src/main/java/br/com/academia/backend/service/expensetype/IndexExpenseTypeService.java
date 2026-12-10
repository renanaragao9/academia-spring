package br.com.academia.backend.service.expensetype;

import java.util.List;

import br.com.academia.backend.dto.resources.ExpenseTypeResponse;
import br.com.academia.backend.repository.ExpenseTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexExpenseTypeService {

	private final ExpenseTypeRepository expenseTypeRepository;

	public IndexExpenseTypeService(ExpenseTypeRepository expenseTypeRepository) {
		this.expenseTypeRepository = expenseTypeRepository;
	}

	@Transactional(readOnly = true)
	public List<ExpenseTypeResponse> run() {
		return expenseTypeRepository.findAll().stream().map(ExpenseTypeResponse::from).toList();
	}
}
