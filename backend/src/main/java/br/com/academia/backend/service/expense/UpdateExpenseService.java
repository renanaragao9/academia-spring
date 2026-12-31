package br.com.academia.backend.service.expense;

import java.time.LocalDate;

import br.com.academia.backend.dto.requests.ExpenseRequest;
import br.com.academia.backend.dto.resources.ExpenseResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Expense;
import br.com.academia.backend.entity.ExpenseType;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.ExpenseRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.expensetype.ShowExpenseTypeService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UpdateExpenseService {

	private final ExpenseRepository expenseRepository;

	private final ShowExpenseService showExpenseService;

	private final ShowCompanyService showCompanyService;

	private final ShowExpenseTypeService showExpenseTypeService;

	public UpdateExpenseService(
			ExpenseRepository expenseRepository,
			ShowExpenseService showExpenseService,
			ShowCompanyService showCompanyService,
			ShowExpenseTypeService showExpenseTypeService
		) {
			this.expenseRepository = expenseRepository;
			this.showExpenseService = showExpenseService;
			this.showCompanyService = showCompanyService;
			this.showExpenseTypeService = showExpenseTypeService;
		}

	@Transactional
	public ExpenseResponse run(Long id, ExpenseRequest expenseRequest) {
		Expense expense = showExpenseService.find(id);
		Company company = expenseRequest.companyId() == null ? null : showCompanyService.find(expenseRequest.companyId());
		ExpenseType expenseType = showExpenseTypeService.find(expenseRequest.expenseTypeId());
		fill(expense, expenseRequest, company, expenseType, expense.getUser());

		return ExpenseResponse.from(expenseRepository.saveAndFlush(expense));
	}

	static void fill(
		Expense expense,
		ExpenseRequest expenseRequest,
		Company company,
		ExpenseType expenseType,
		User user
	) {
		boolean isPaid = "paid".equals(expenseRequest.status());
		boolean wasPaid = "paid".equals(expense.getStatus());
		if (!isPaid && (expenseRequest.datePayment() != null || expenseRequest.amountPaid() != null)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Pagamento só pode ser informado em despesa paga.");
		}

		if (!isPaid) {
			expense.setDatePayment(null);
			expense.setAmountPaid(null);
		} else {
			if (expenseRequest.datePayment() != null) {
				expense.setDatePayment(expenseRequest.datePayment());
			} else if (!wasPaid) {
				expense.setDatePayment(LocalDate.now());
			}
			expense.setAmountPaid(expenseRequest.amountPaid() != null ? expenseRequest.amountPaid() : expenseRequest.totalAmount());
		}

		expense.setType(expenseRequest.type());
		expense.setStatus(expenseRequest.status());
		expense.setDescription(expenseRequest.description());
		expense.setDateMaturity(expenseRequest.dateMaturity());
		expense.setTotalAmount(expenseRequest.totalAmount());
		expense.setExpenseType(expenseType);
		expense.setUser(user);
		if (company != null) {
			expense.setCompany(company);
		}
	}
}
