package br.com.academia.backend.service.expensetype;

import br.com.academia.backend.dto.resources.ExpenseTypeResponse;
import br.com.academia.backend.entity.ExpenseType;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ExpenseTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowExpenseTypeService {

	private final ExpenseTypeRepository expenseTypeRepository;

	public ShowExpenseTypeService(ExpenseTypeRepository expenseTypeRepository) {
		this.expenseTypeRepository = expenseTypeRepository;
	}

	@Transactional(readOnly = true)
	public ExpenseTypeResponse run(Long id) {
		return ExpenseTypeResponse.from(find(id));
	}

	public ExpenseType find(Long id) {
		return expenseTypeRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("ExpenseType", id));
	}
}
