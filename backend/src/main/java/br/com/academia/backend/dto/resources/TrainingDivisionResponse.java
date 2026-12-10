package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.TrainingDivision;

public record TrainingDivisionResponse(
	Long id,
	String name,
	String description,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static TrainingDivisionResponse from(TrainingDivision trainingDivision) {
		return new TrainingDivisionResponse(
				trainingDivision.getId(),
				trainingDivision.getName(),
				trainingDivision.getDescription(),
				trainingDivision.isActive(),
				trainingDivision.getCompany() == null ? null : trainingDivision.getCompany().getId(),
				trainingDivision.getCreatedAt(),
				trainingDivision.getUpdatedAt());
	}
}
