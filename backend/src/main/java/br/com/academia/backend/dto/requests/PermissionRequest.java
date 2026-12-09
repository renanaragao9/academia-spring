package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;

public record PermissionRequest(
	@NotBlank String name,
	@NotBlank String code,
	@NotBlank String group,
	String description
) {
}
