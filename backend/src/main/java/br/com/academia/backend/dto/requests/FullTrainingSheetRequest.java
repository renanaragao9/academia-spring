package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record FullTrainingSheetRequest(
	@NotBlank String name,
	LocalDate startDate,
	LocalDate endDate,
	Boolean isActive,
	@NotNull Long studentId,
	Long createdById,
	Long updatedById,
	Long companyId,
	@NotEmpty @Valid List<Division> divisions
) {

	public record Division(
		@PositiveOrZero Short order,
		@NotNull Long trainingDivisionId,
		@Valid List<Exercise> exercises
	) {
	}

	public record Exercise(
		String repetitions,
		String observation,
		@PositiveOrZero @Digits(integer = 4, fraction = 2) BigDecimal load,
		@PositiveOrZero Short restSeconds,
		@PositiveOrZero Short series,
		@PositiveOrZero Short order,
		@NotNull Long exerciseId
	) {
	}
}
