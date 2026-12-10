package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record ExpenseRequest(
	@NotBlank String type,
	@NotBlank String status,
	String description,
	@NotNull LocalDate dateMaturity,
	@NotNull @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal totalAmount,
	@NotNull Long expenseTypeId,
	@NotNull Long userId,
	Long companyId
) {
}
