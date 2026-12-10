package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.AssessmentItem;

public record AssessmentItemResponse(
	Long id,
	String unit,
	String notes,
	BigDecimal value,
	Integer order,
	Long assessmentId,
	Long measurementTypeId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static AssessmentItemResponse from(AssessmentItem assessmentItem) {
		return new AssessmentItemResponse(
				assessmentItem.getId(),
				assessmentItem.getUnit(),
				assessmentItem.getNotes(),
				assessmentItem.getValue(),
				assessmentItem.getOrder(),
				assessmentItem.getAssessment().getId(),
				assessmentItem.getMeasurementType().getId(),
				assessmentItem.getCreatedAt(),
				assessmentItem.getUpdatedAt());
	}
}
