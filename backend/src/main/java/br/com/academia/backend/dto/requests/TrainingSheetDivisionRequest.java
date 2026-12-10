package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record TrainingSheetDivisionRequest(
	@PositiveOrZero Short order,
	@NotNull Long trainingSheetId,
	@NotNull Long trainingDivisionId
) {
}
