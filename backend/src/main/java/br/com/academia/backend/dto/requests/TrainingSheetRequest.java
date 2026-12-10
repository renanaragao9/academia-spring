package br.com.academia.backend.dto.requests;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TrainingSheetRequest(
	@NotBlank String name,
	LocalDate startDate,
	LocalDate endDate,
	Boolean isActive,
	@NotNull Long studentId,
	Long createdById,
	Long updatedById,
	Long companyId
) {
}
