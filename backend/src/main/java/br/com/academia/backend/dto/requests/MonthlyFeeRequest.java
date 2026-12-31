package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record MonthlyFeeRequest(
	@Size(max = 20) String status,
	LocalDate datePayment,
	@NotNull LocalDate startDate,
	LocalDate endDate,
	@PositiveOrZero @Digits(integer = 6, fraction = 2) BigDecimal fullPayment,
	@PositiveOrZero @Digits(integer = 6, fraction = 2) BigDecimal discountPayment,
	@PositiveOrZero @Digits(integer = 6, fraction = 2) BigDecimal amountPaid,
	@NotNull Long studentId,
	@NotNull Long paymentTypeId,
	@NotNull Long planTypeId,
	Long companyId,
	LocalDate dueDate
) {
}
