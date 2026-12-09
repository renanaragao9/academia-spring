package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record PlanTypeRequest(
	@NotBlank String name,
	String description,
	@PositiveOrZero @Digits(integer = 6, fraction = 2) BigDecimal amountBase,
	@PositiveOrZero Short periodDays,
	Boolean isActive,
	Long companyId
) {
}
