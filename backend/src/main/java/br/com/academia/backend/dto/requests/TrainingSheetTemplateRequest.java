package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TrainingSheetTemplateRequest(
	@NotBlank @Size(max = 120) String name,
	@NotBlank @Size(max = 200000) String payload
) {
}
