package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfileRequest(
	@NotBlank @Size(max = 255) String name,
	@Size(max = 255) String phone
) {
}
