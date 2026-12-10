package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.AssessmentItem;

public record FullAssessmentResponse(
	AssessmentResponse assessment,
	List<Item> items
) {

	public record Item(
		Long id,
		String unit,
		String notes,
		BigDecimal value,
		Integer order,
		Long measurementTypeId,
		String measurementTypeName
	) {
	}

	public static FullAssessmentResponse from(Assessment assessment, List<AssessmentItem> assessmentItems) {
		List<Item> itemResponses = assessmentItems.stream()
				.sorted(Comparator.comparing(AssessmentItem::getOrder))
				.map(assessmentItem -> new Item(
						assessmentItem.getId(),
						assessmentItem.getUnit(),
						assessmentItem.getNotes(),
						assessmentItem.getValue(),
						assessmentItem.getOrder(),
						assessmentItem.getMeasurementType().getId(),
						assessmentItem.getMeasurementType().getName()))
				.toList();

		return new FullAssessmentResponse(AssessmentResponse.from(assessment), itemResponses);
	}
}
