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
public class UpdateExpenseService {

	private final ExpenseRepository expenseRepository;

	private final ShowExpenseService showExpenseService;

	private final ShowCompanyService showCompanyService;

	private final ShowExpenseTypeService showExpenseTypeService;

	private final ShowUserService showUserService;

	public UpdateExpenseService(
			ExpenseRepository expenseRepository,
			ShowExpenseService showExpenseService,
			ShowCompanyService showCompanyService,
			ShowExpenseTypeService showExpenseTypeService,
			ShowUserService showUserService
		) {
			this.expenseRepository = expenseRepository;
			this.showExpenseService = showExpenseService;
			this.showCompanyService = showCompanyService;
			this.showExpenseTypeService = showExpenseTypeService;
			this.showUserService = showUserService;
		}

	@Transactional
	public ExpenseResponse run(Long id, ExpenseRequest expenseRequest) {
		Expense expense = showExpenseService.find(id);
		Company company = expenseRequest.companyId() == null ? null : showCompanyService.find(expenseRequest.companyId());
		ExpenseType expenseType = showExpenseTypeService.find(expenseRequest.expenseTypeId());
		User user = showUserService.find(expenseRequest.userId());

		fill(expense, expenseRequest, company, expenseType, user);

		return ExpenseResponse.from(expenseRepository.saveAndFlush(expense));
	}

	static void fill(
		Expense expense,
		ExpenseRequest expenseRequest,
		Company company,
		ExpenseType expenseType,
		User user
	) {
		expense.setType(expenseRequest.type());
		expense.setStatus(expenseRequest.status());
		expense.setDescription(expenseRequest.description());
		expense.setDateMaturity(expenseRequest.dateMaturity());
		expense.setTotalAmount(expenseRequest.totalAmount());
		expense.setExpenseType(expenseType);
		expense.setUser(user);
		expense.setCompany(company);
	}
}
