package br.com.academia.backend.dto.resources;

import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.Assessment;

public record AssessmentResponse(
	Long id,
	String name,
	String observations,
	LocalDate startDate,
	LocalDate endDate,
	boolean isActive,
	Long studentId,
	Long createdById,
	Long updatedById,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static AssessmentResponse from(Assessment assessment) {
		return new AssessmentResponse(
				assessment.getId(),
				assessment.getName(),
				assessment.getObservations(),
				assessment.getStartDate(),
				assessment.getEndDate(),
				assessment.isActive(),
				assessment.getStudent().getId(),
				assessment.getCreatedBy() == null ? null : assessment.getCreatedBy().getId(),
				assessment.getUpdatedBy() == null ? null : assessment.getUpdatedBy().getId(),
				assessment.getCompany() == null ? null : assessment.getCompany().getId(),
				assessment.getCreatedAt(),
				assessment.getUpdatedAt());
	}
}
