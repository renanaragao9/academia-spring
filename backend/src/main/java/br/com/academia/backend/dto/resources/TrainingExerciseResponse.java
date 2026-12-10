package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.TrainingExercise;

public record TrainingExerciseResponse(
	Long id,
	String repetitions,
	String observation,
	BigDecimal load,
	Short restSeconds,
	Short series,
	Short order,
	Long trainingSheetDivisionId,
	Long exerciseId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static TrainingExerciseResponse from(TrainingExercise trainingExercise) {
		return new TrainingExerciseResponse(
				trainingExercise.getId(),
				trainingExercise.getRepetitions(),
				trainingExercise.getObservation(),
				trainingExercise.getLoad(),
				trainingExercise.getRestSeconds(),
				trainingExercise.getSeries(),
				trainingExercise.getOrder(),
				trainingExercise.getTrainingSheetDivision().getId(),
				trainingExercise.getExercise().getId(),
				trainingExercise.getCreatedAt(),
				trainingExercise.getUpdatedAt());
	}
}
