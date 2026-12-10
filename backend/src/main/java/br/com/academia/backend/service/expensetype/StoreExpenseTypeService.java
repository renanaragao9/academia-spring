package br.com.academia.backend.service.expensetype;

import br.com.academia.backend.dto.requests.ExpenseTypeRequest;
import br.com.academia.backend.dto.resources.ExpenseTypeResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.ExpenseType;
import br.com.academia.backend.repository.ExpenseTypeRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreExpenseTypeService {

	private final ExpenseTypeRepository expenseTypeRepository;

	private final ShowCompanyService showCompanyService;

	public StoreExpenseTypeService(
			ExpenseTypeRepository expenseTypeRepository,
			ShowCompanyService showCompanyService
		) {
			this.expenseTypeRepository = expenseTypeRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public ExpenseTypeResponse run(ExpenseTypeRequest expenseTypeRequest) {
		Company company = expenseTypeRequest.companyId() == null ? null : showCompanyService.find(expenseTypeRequest.companyId());

		ExpenseType expenseType = new ExpenseType();
		UpdateExpenseTypeService.fill(expenseType, expenseTypeRequest, company);

		return ExpenseTypeResponse.from(expenseTypeRepository.saveAndFlush(expenseType));
	}
}
