package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CompanyRequest(
	@NotBlank String name,
	@NotBlank
	@Pattern(regexp = "[a-z0-9]+(-[a-z0-9]+)*", message = "must be lowercase letters, digits and hyphens")
	String slug,
	String domain,
	String logoPath,
	String landingView,
	@Email String email,
	String phone,
	String document,
	String status
) {
}
