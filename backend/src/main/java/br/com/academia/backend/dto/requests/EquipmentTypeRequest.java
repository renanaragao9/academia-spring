package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;

public record EquipmentTypeRequest(
	@NotBlank String name,
	String description,
	Boolean isActive,
	Long companyId
) {
}
