package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ExerciseRequest(
	@NotBlank String name,
	String imagePath,
	String gifPath,
	String videoPath,
	String description,
	Boolean isActive,
	@NotNull Long equipmentTypeId,
	@NotNull Long muscleGroupId,
	Long companyId
) {
}
