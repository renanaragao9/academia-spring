package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AssessmentItemRequest(
	@Size(max = 20) String unit,
	String notes,
	@NotNull @Digits(integer = 6, fraction = 2) BigDecimal value,
	Integer order,
	@NotNull Long assessmentId,
	@NotNull Long measurementTypeId
) {
}
