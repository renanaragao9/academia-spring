package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.MeasurementType;

public record MeasurementTypeResponse(
	Long id,
	String name,
	String description,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static MeasurementTypeResponse from(MeasurementType measurementType) {
		return new MeasurementTypeResponse(
				measurementType.getId(),
				measurementType.getName(),
				measurementType.getDescription(),
				measurementType.isActive(),
				measurementType.getCompany() == null ? null : measurementType.getCompany().getId(),
				measurementType.getCreatedAt(),
				measurementType.getUpdatedAt());
	}
}
