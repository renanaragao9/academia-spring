package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.Expense;

public record ExpenseResponse(
	Long id,
	String type,
	String status,
	String description,
	LocalDate dateMaturity,
	BigDecimal totalAmount,
	LocalDate datePayment,
	BigDecimal amountPaid,
	Long expenseTypeId,
	Long userId,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static ExpenseResponse from(Expense expense) {
		return new ExpenseResponse(
				expense.getId(),
				expense.getType(),
				expense.getStatus(),
				expense.getDescription(),
				expense.getDateMaturity(),
				expense.getTotalAmount(),
				expense.getDatePayment(),
				expense.getAmountPaid(),
				expense.getExpenseType().getId(),
				expense.getUser().getId(),
				expense.getCompany() == null ? null : expense.getCompany().getId(),
				expense.getCreatedAt(),
				expense.getUpdatedAt());
	}
}
