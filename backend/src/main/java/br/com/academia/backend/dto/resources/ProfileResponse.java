package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.User;

public record ProfileResponse(
	String name,
	String email,
	String phone,
	String imagePath,
	String roleName,
	String companyName,
	LocalDateTime lastLoginAt
) {

	public static ProfileResponse from(User user) {
		return new ProfileResponse(
				user.getName(),
				user.getEmail(),
				user.getPhone(),
				AuthResponse.AuthUser.photoUrl(user),
				user.getRole() == null ? null : user.getRole().getName(),
				user.getCompany() == null ? null : user.getCompany().getName(),
				user.getLastLoginAt());
	}
}
