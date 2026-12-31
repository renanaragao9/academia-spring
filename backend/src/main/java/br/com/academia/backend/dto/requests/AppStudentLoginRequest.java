package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AppStudentLoginRequest(
	@NotBlank @Size(max = 255) String email,
	@NotBlank @Size(max = 200) String password,
	Long companyId
) {
}
