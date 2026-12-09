package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;

public record RoleRequest(
	@NotBlank String name,
	String description,
	Long companyId
) {
}
