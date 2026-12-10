package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record TrainingExerciseRequest(
	String repetitions,
	String observation,
	@PositiveOrZero @Digits(integer = 4, fraction = 2) BigDecimal load,
	@PositiveOrZero Short restSeconds,
	@PositiveOrZero Short series,
	@PositiveOrZero Short order,
	@NotNull Long trainingSheetDivisionId,
	@NotNull Long exerciseId
) {
}
