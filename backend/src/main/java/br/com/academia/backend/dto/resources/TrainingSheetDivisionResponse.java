package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.TrainingSheetDivision;

public record TrainingSheetDivisionResponse(
	Long id,
	Short order,
	Long trainingSheetId,
	Long trainingDivisionId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static TrainingSheetDivisionResponse from(TrainingSheetDivision trainingSheetDivision) {
		return new TrainingSheetDivisionResponse(
				trainingSheetDivision.getId(),
				trainingSheetDivision.getOrder(),
				trainingSheetDivision.getTrainingSheet().getId(),
				trainingSheetDivision.getTrainingDivision().getId(),
				trainingSheetDivision.getCreatedAt(),
				trainingSheetDivision.getUpdatedAt());
	}
}
