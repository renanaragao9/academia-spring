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
public class UpdateExpenseTypeService {

	private final ExpenseTypeRepository expenseTypeRepository;

	private final ShowExpenseTypeService showExpenseTypeService;

	private final ShowCompanyService showCompanyService;

	public UpdateExpenseTypeService(
			ExpenseTypeRepository expenseTypeRepository,
			ShowExpenseTypeService showExpenseTypeService,
			ShowCompanyService showCompanyService
		) {
			this.expenseTypeRepository = expenseTypeRepository;
			this.showExpenseTypeService = showExpenseTypeService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public ExpenseTypeResponse run(Long id, ExpenseTypeRequest expenseTypeRequest) {
		ExpenseType expenseType = showExpenseTypeService.find(id);
		Company company = expenseTypeRequest.companyId() == null ? null : showCompanyService.find(expenseTypeRequest.companyId());

		fill(expenseType, expenseTypeRequest, company);

		return ExpenseTypeResponse.from(expenseTypeRepository.saveAndFlush(expenseType));
	}

	static void fill(ExpenseType expenseType, ExpenseTypeRequest expenseTypeRequest, Company company) {
		expenseType.setName(expenseTypeRequest.name());
		expenseType.setDescription(expenseTypeRequest.description());

		if (expenseTypeRequest.isActive() != null) {
			expenseType.setActive(expenseTypeRequest.isActive());
		}

		if (company != null) {
			expenseType.setCompany(company);
		}
	}
}
