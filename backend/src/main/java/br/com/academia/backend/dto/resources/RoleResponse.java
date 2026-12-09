package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.Role;

public record RoleResponse(
	Long id,
	String name,
	String description,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static RoleResponse from(Role role) {
		return new RoleResponse(
				role.getId(),
				role.getName(),
				role.getDescription(),
				role.getCompany() == null ? null : role.getCompany().getId(),
				role.getCreatedAt(),
				role.getUpdatedAt());
	}
}
