package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TrainingSheetDraftRequest(
	@Size(max = 255) String name,
	Long studentId,
	@NotBlank @Size(max = 200000) String payload
) {
}
