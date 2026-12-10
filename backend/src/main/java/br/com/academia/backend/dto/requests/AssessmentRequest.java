package br.com.academia.backend.dto.requests;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;

public record AssessmentRequest(
	String name,
	String observations,
	LocalDate startDate,
	LocalDate endDate,
	Boolean isActive,
	@NotNull Long studentId,
	Long createdById,
	Long updatedById,
	Long companyId
) {
}
