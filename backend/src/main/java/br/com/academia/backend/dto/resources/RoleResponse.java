package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.stream.Collectors;

import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.entity.Role;

public record RoleResponse(
	Long id,
	String name,
	String description,
	Long companyId,
	Set<Long> permissionIds,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static RoleResponse from(Role role) {
		return new RoleResponse(
				role.getId(),
				role.getName(),
				role.getDescription(),
				role.getCompany() == null ? null : role.getCompany().getId(),
				role.getPermissions().stream().map(Permission::getId).collect(Collectors.toSet()),
				role.getCreatedAt(),
				role.getUpdatedAt());
	}
}
