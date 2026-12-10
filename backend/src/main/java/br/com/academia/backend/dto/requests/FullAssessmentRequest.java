package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record FullAssessmentRequest(
	String name,
	String observations,
	LocalDate startDate,
	LocalDate endDate,
	Boolean isActive,
	@NotNull Long studentId,
	Long createdById,
	Long updatedById,
	Long companyId,
	@NotEmpty @Valid List<Item> items
) {

	public record Item(
		@Size(max = 20) String unit,
		String notes,
		@NotNull @Digits(integer = 6, fraction = 2) BigDecimal value,
		Integer order,
		@NotNull Long measurementTypeId
	) {
	}
}
