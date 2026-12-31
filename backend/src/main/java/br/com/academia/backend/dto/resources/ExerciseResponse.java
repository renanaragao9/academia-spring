package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;

public record ExerciseResponse(
	Long id,
	String name,
	String imagePath,
	String gifPath,
	String videoPath,
	String description,
	boolean isActive,
	Long equipmentTypeId,
	Long muscleGroupId,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static ExerciseResponse from(Exercise exercise) {
		return new ExerciseResponse(
				exercise.getId(),
				exercise.getName(),
				ExerciseMediaKind.IMAGE.url(exercise.getId(), exercise.getImagePath()),
				ExerciseMediaKind.GIF.url(exercise.getId(), exercise.getGifPath()),
				exercise.getVideoPath(),
				exercise.getDescription(),
				exercise.isActive(),
				exercise.getEquipmentType().getId(),
				exercise.getMuscleGroup().getId(),
				exercise.getCompany() == null ? null : exercise.getCompany().getId(),
				exercise.getCreatedAt(),
				exercise.getUpdatedAt());
	}
}
