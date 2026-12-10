package br.com.academia.backend.service.expense;

import br.com.academia.backend.dto.requests.ExpenseRequest;
import br.com.academia.backend.dto.resources.ExpenseResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Expense;
import br.com.academia.backend.entity.ExpenseType;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.ExpenseRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.expensetype.ShowExpenseTypeService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreExpenseService {

	private final ExpenseRepository expenseRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowExpenseTypeService showExpenseTypeService;

	private final ShowUserService showUserService;

	public StoreExpenseService(
			ExpenseRepository expenseRepository,
			ShowCompanyService showCompanyService,
			ShowExpenseTypeService showExpenseTypeService,
			ShowUserService showUserService
		) {
			this.expenseRepository = expenseRepository;
			this.showCompanyService = showCompanyService;
			this.showExpenseTypeService = showExpenseTypeService;
			this.showUserService = showUserService;
		}

	@Transactional
	public ExpenseResponse run(ExpenseRequest expenseRequest) {
		Company company = expenseRequest.companyId() == null ? null : showCompanyService.find(expenseRequest.companyId());
		ExpenseType expenseType = showExpenseTypeService.find(expenseRequest.expenseTypeId());
		User user = showUserService.find(expenseRequest.userId());

		Expense expense = new Expense();
		UpdateExpenseService.fill(expense, expenseRequest, company, expenseType, user);

		return ExpenseResponse.from(expenseRepository.saveAndFlush(expense));
	}
}
