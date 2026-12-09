package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserRequest(
	@NotBlank String name,
	@NotBlank @Email String email,
	String phone,
	String status,
	@Size(min = 8) String password,
	String imagePath,
	Boolean isSuperAdmin,
	Long roleId,
	Long companyId
) {
}
