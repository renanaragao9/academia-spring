package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.User;

public record UserResponse(
	Long id,
	String name,
	String email,
	String phone,
	String status,
	String imagePath,
	LocalDateTime lastLoginAt,
	LocalDateTime emailVerifiedAt,
	boolean isSuperAdmin,
	Long roleId,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static UserResponse from(User user) {
		return new UserResponse(
				user.getId(),
				user.getName(),
				user.getEmail(),
				user.getPhone(),
				user.getStatus(),
				photoUrl(user),
				user.getLastLoginAt(),
				user.getEmailVerifiedAt(),
				user.isSuperAdmin(),
				user.getRole() == null ? null : user.getRole().getId(),
				user.getCompany() == null ? null : user.getCompany().getId(),
				user.getCreatedAt(),
				user.getUpdatedAt());
	}

	private static String photoUrl(User user) {
		String path = user.getImagePath();

		if (path == null || path.startsWith("/") || path.startsWith("http")) {
			return path;
		}

		return "/bff/users/" + user.getId() + "/photo?v=" + Integer.toHexString(path.hashCode());
	}
}
