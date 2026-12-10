package br.com.academia.backend.service.assessmentitem;

import br.com.academia.backend.dto.requests.AssessmentItemRequest;
import br.com.academia.backend.dto.resources.AssessmentItemResponse;
import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.entity.MeasurementType;
import br.com.academia.backend.repository.AssessmentItemRepository;
import br.com.academia.backend.service.assessment.ShowAssessmentService;
import br.com.academia.backend.service.measurementtype.ShowMeasurementTypeService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateAssessmentItemService {

	private final AssessmentItemRepository assessmentItemRepository;

	private final ShowAssessmentItemService showAssessmentItemService;

	private final ShowAssessmentService showAssessmentService;

	private final ShowMeasurementTypeService showMeasurementTypeService;

	public UpdateAssessmentItemService(
			AssessmentItemRepository assessmentItemRepository,
			ShowAssessmentItemService showAssessmentItemService,
			ShowAssessmentService showAssessmentService,
			ShowMeasurementTypeService showMeasurementTypeService
		) {
			this.assessmentItemRepository = assessmentItemRepository;
			this.showAssessmentItemService = showAssessmentItemService;
			this.showAssessmentService = showAssessmentService;
			this.showMeasurementTypeService = showMeasurementTypeService;
		}

	@Transactional
	public AssessmentItemResponse run(Long id, AssessmentItemRequest assessmentItemRequest) {
		AssessmentItem assessmentItem = showAssessmentItemService.find(id);
		Assessment assessment = showAssessmentService.find(assessmentItemRequest.assessmentId());
		MeasurementType measurementType = showMeasurementTypeService.find(assessmentItemRequest.measurementTypeId());

		fill(assessmentItem, assessmentItemRequest, assessment, measurementType);

		return AssessmentItemResponse.from(assessmentItemRepository.saveAndFlush(assessmentItem));
	}

	static void fill(
		AssessmentItem assessmentItem,
		AssessmentItemRequest assessmentItemRequest,
		Assessment assessment,
		MeasurementType measurementType
	) {
		assessmentItem.setUnit(assessmentItemRequest.unit());
		assessmentItem.setNotes(assessmentItemRequest.notes());
		assessmentItem.setValue(assessmentItemRequest.value());
		if (assessmentItemRequest.order() != null) {
			assessmentItem.setOrder(assessmentItemRequest.order());
		}
		assessmentItem.setAssessment(assessment);
		assessmentItem.setMeasurementType(measurementType);
	}
}
