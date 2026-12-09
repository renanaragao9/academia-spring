package br.com.academia.backend.dto.requests;

import java.util.Set;

import jakarta.validation.constraints.NotBlank;

public record RoleRequest(
	@NotBlank String name,
	String description,
	Long companyId,
	Set<Long> permissionIds
) {
}
