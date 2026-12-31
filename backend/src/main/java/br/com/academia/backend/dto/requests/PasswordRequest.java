package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PasswordRequest(
	@NotBlank String currentPassword,
	@NotBlank @Size(min = 8, max = 72, message = "A senha deve ter de 8 a 72 caracteres.") String newPassword
) {
}
