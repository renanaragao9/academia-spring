package br.com.academia.backend.service.assessment;

import br.com.academia.backend.dto.requests.AssessmentRequest;
import br.com.academia.backend.dto.resources.AssessmentResponse;
import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.AssessmentRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateAssessmentService {

	private final AssessmentRepository assessmentRepository;

	private final ShowAssessmentService showAssessmentService;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowUserService showUserService;

	public UpdateAssessmentService(
			AssessmentRepository assessmentRepository,
			ShowAssessmentService showAssessmentService,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService
		) {
			this.assessmentRepository = assessmentRepository;
			this.showAssessmentService = showAssessmentService;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showUserService = showUserService;
		}

	@Transactional
	public AssessmentResponse run(Long id, AssessmentRequest assessmentRequest) {
		Assessment assessment = showAssessmentService.find(id);
		Company company = assessmentRequest.companyId() == null ? null : showCompanyService.find(assessmentRequest.companyId());
		Student student = showStudentService.find(assessmentRequest.studentId());
		User updatedBy = assessmentRequest.updatedById() == null ? null : showUserService.find(assessmentRequest.updatedById());

		fill(assessment, assessmentRequest, company, student, updatedBy);

		return AssessmentResponse.from(assessmentRepository.saveAndFlush(assessment));
	}

	static void fill(
		Assessment assessment,
		AssessmentRequest assessmentRequest,
		Company company,
		Student student,
		User updatedBy
	) {
		assessment.setName(assessmentRequest.name());
		assessment.setObservations(assessmentRequest.observations());
		assessment.setStartDate(assessmentRequest.startDate());
		assessment.setEndDate(assessmentRequest.endDate());

		if (assessmentRequest.isActive() != null) {
			assessment.setActive(assessmentRequest.isActive());
		}

		assessment.setStudent(student);
		assessment.setUpdatedBy(updatedBy);
		assessment.setCompany(company);
	}
}
