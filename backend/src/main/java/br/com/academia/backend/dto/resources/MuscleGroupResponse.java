package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.MuscleGroup;

public record MuscleGroupResponse(
	Long id,
	String name,
	String description,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static MuscleGroupResponse from(MuscleGroup muscleGroup) {
		return new MuscleGroupResponse(
				muscleGroup.getId(),
				muscleGroup.getName(),
				muscleGroup.getDescription(),
				muscleGroup.isActive(),
				muscleGroup.getCompany() == null ? null : muscleGroup.getCompany().getId(),
				muscleGroup.getCreatedAt(),
				muscleGroup.getUpdatedAt());
	}
}
