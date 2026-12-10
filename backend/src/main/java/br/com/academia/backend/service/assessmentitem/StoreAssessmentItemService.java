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
public class StoreAssessmentItemService {

	private final AssessmentItemRepository assessmentItemRepository;

	private final ShowAssessmentService showAssessmentService;

	private final ShowMeasurementTypeService showMeasurementTypeService;

	public StoreAssessmentItemService(
			AssessmentItemRepository assessmentItemRepository,
			ShowAssessmentService showAssessmentService,
			ShowMeasurementTypeService showMeasurementTypeService
		) {
			this.assessmentItemRepository = assessmentItemRepository;
			this.showAssessmentService = showAssessmentService;
			this.showMeasurementTypeService = showMeasurementTypeService;
		}

	@Transactional
	public AssessmentItemResponse run(AssessmentItemRequest assessmentItemRequest) {
		Assessment assessment = showAssessmentService.find(assessmentItemRequest.assessmentId());
		MeasurementType measurementType = showMeasurementTypeService.find(assessmentItemRequest.measurementTypeId());

		AssessmentItem assessmentItem = new AssessmentItem();
		UpdateAssessmentItemService.fill(assessmentItem, assessmentItemRequest, assessment, measurementType);

		return AssessmentItemResponse.from(assessmentItemRepository.saveAndFlush(assessmentItem));
	}
}
