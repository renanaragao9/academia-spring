package br.com.academia.backend.service.assessment;

import java.util.ArrayList;
import java.util.List;

import br.com.academia.backend.dto.requests.AssessmentRequest;
import br.com.academia.backend.dto.requests.FullAssessmentRequest;
import br.com.academia.backend.dto.resources.FullAssessmentResponse;
import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.repository.AssessmentItemRepository;
import br.com.academia.backend.repository.AssessmentRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.measurementtype.ShowMeasurementTypeService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreFullAssessmentService {

	private final AssessmentRepository assessmentRepository;

	private final AssessmentItemRepository assessmentItemRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowUserService showUserService;

	private final ShowMeasurementTypeService showMeasurementTypeService;

	public StoreFullAssessmentService(
			AssessmentRepository assessmentRepository,
			AssessmentItemRepository assessmentItemRepository,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService,
			ShowMeasurementTypeService showMeasurementTypeService
		) {
			this.assessmentRepository = assessmentRepository;
			this.assessmentItemRepository = assessmentItemRepository;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showUserService = showUserService;
			this.showMeasurementTypeService = showMeasurementTypeService;
		}

	// tudo numa transação: se qualquer id for inválido, nada é gravado
	@Transactional
	public FullAssessmentResponse run(FullAssessmentRequest request) {
		Assessment assessment = new Assessment();
		UpdateAssessmentService.fill(
				assessment,
				new AssessmentRequest(
						request.name(), request.observations(), request.startDate(), request.endDate(),
						request.isActive(), request.studentId(), request.createdById(), request.updatedById(),
						request.companyId()),
				request.companyId() == null ? null : showCompanyService.find(request.companyId()),
				showStudentService.find(request.studentId()),
				request.updatedById() == null ? null : showUserService.find(request.updatedById()));
		assessment.setCreatedBy(request.createdById() == null ? null : showUserService.find(request.createdById()));
		assessmentRepository.saveAndFlush(assessment);

		List<AssessmentItem> assessmentItems = new ArrayList<>();

		for (int itemIndex = 0; itemIndex < request.items().size(); itemIndex++) {
			FullAssessmentRequest.Item itemRequest = request.items().get(itemIndex);

			AssessmentItem assessmentItem = new AssessmentItem();
			assessmentItem.setAssessment(assessment);
			assessmentItem.setMeasurementType(showMeasurementTypeService.find(itemRequest.measurementTypeId()));
			assessmentItem.setUnit(itemRequest.unit());
			assessmentItem.setNotes(itemRequest.notes());
			assessmentItem.setValue(itemRequest.value());
			// sem "order", vale a posição na lista (1, 2, 3...)
			assessmentItem.setOrder(itemRequest.order() != null ? itemRequest.order() : itemIndex + 1);
			assessmentItems.add(assessmentItemRepository.saveAndFlush(assessmentItem));
		}

		return FullAssessmentResponse.from(assessment, assessmentItems);
	}
}
