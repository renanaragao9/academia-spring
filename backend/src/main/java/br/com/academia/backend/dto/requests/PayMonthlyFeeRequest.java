package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.PositiveOrZero;

public record PayMonthlyFeeRequest(
	LocalDate datePayment,
	@PositiveOrZero @Digits(integer = 6, fraction = 2) BigDecimal amountPaid
) {
}
