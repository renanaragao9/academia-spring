package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;

public record FullTrainingSheetResponse(
	TrainingSheetResponse sheet,
	List<Division> divisions
) {

	public record Division(
		Long id,
		Short order,
		Long trainingDivisionId,
		String trainingDivisionName,
		List<Exercise> exercises
	) {
	}

	public record Exercise(
		Long id,
		String repetitions,
		String observation,
		BigDecimal load,
		Short restSeconds,
		Short series,
		Short order,
		Long exerciseId,
		String exerciseName
	) {
	}

	public static FullTrainingSheetResponse from(
		TrainingSheet trainingSheet,
		List<TrainingSheetDivision> divisions,
		List<TrainingExercise> exercises
	) {
		Map<Long, List<TrainingExercise>> exercisesByDivision = exercises.stream()
				.collect(Collectors.groupingBy(trainingExercise -> trainingExercise.getTrainingSheetDivision().getId()));

		List<Division> divisionResponses = divisions.stream()
				.sorted(Comparator.comparing(TrainingSheetDivision::getOrder))
				.map(trainingSheetDivision -> new Division(
						trainingSheetDivision.getId(),
						trainingSheetDivision.getOrder(),
						trainingSheetDivision.getTrainingDivision().getId(),
						trainingSheetDivision.getTrainingDivision().getName(),
						exercisesByDivision.getOrDefault(trainingSheetDivision.getId(), List.of()).stream()
								.sorted(Comparator.comparing(TrainingExercise::getOrder))
								.map(trainingExercise -> new Exercise(
										trainingExercise.getId(),
										trainingExercise.getRepetitions(),
										trainingExercise.getObservation(),
										trainingExercise.getLoad(),
										trainingExercise.getRestSeconds(),
										trainingExercise.getSeries(),
										trainingExercise.getOrder(),
										trainingExercise.getExercise().getId(),
										trainingExercise.getExercise().getName()))
								.toList()))
				.toList();

		return new FullTrainingSheetResponse(TrainingSheetResponse.from(trainingSheet), divisionResponses);
	}
}
