package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.ExpenseType;

public record ExpenseTypeResponse(
	Long id,
	String name,
	String description,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static ExpenseTypeResponse from(ExpenseType expenseType) {
		return new ExpenseTypeResponse(
				expenseType.getId(),
				expenseType.getName(),
				expenseType.getDescription(),
				expenseType.isActive(),
				expenseType.getCompany() == null ? null : expenseType.getCompany().getId(),
				expenseType.getCreatedAt(),
				expenseType.getUpdatedAt());
	}
}
