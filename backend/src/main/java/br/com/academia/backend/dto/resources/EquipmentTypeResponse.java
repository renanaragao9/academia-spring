package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.EquipmentType;

public record EquipmentTypeResponse(
	Long id,
	String name,
	String description,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static EquipmentTypeResponse from(EquipmentType equipmentType) {
		return new EquipmentTypeResponse(
				equipmentType.getId(),
				equipmentType.getName(),
				equipmentType.getDescription(),
				equipmentType.isActive(),
				equipmentType.getCompany() == null ? null : equipmentType.getCompany().getId(),
				equipmentType.getCreatedAt(),
				equipmentType.getUpdatedAt());
	}
}
