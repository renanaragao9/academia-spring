package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.Permission;

public record PermissionResponse(
	Long id,
	String name,
	String code,
	String group,
	String description,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static PermissionResponse from(Permission permission) {
		return new PermissionResponse(
				permission.getId(),
				permission.getName(),
				permission.getCode(),
				permission.getGroup(),
				permission.getDescription(),
				permission.getCreatedAt(),
				permission.getUpdatedAt());
	}
}
