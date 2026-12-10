package br.com.academia.backend.dto.resources;

import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.TrainingSheet;

public record TrainingSheetResponse(
	Long id,
	String name,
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

	public static TrainingSheetResponse from(TrainingSheet trainingSheet) {
		return new TrainingSheetResponse(
				trainingSheet.getId(),
				trainingSheet.getName(),
				trainingSheet.getStartDate(),
				trainingSheet.getEndDate(),
				trainingSheet.isActive(),
				trainingSheet.getStudent().getId(),
				trainingSheet.getCreatedBy().getId(),
				trainingSheet.getUpdatedBy() == null ? null : trainingSheet.getUpdatedBy().getId(),
				trainingSheet.getCompany() == null ? null : trainingSheet.getCompany().getId(),
				trainingSheet.getCreatedAt(),
				trainingSheet.getUpdatedAt());
	}
}
