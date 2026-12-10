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
public class StoreAssessmentService {

	private final AssessmentRepository assessmentRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowUserService showUserService;

	public StoreAssessmentService(
			AssessmentRepository assessmentRepository,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService
		) {
			this.assessmentRepository = assessmentRepository;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showUserService = showUserService;
		}

	@Transactional
	public AssessmentResponse run(AssessmentRequest assessmentRequest) {
		Company company = assessmentRequest.companyId() == null ? null : showCompanyService.find(assessmentRequest.companyId());
		Student student = showStudentService.find(assessmentRequest.studentId());
		User createdBy = assessmentRequest.createdById() == null ? null : showUserService.find(assessmentRequest.createdById());
		User updatedBy = assessmentRequest.updatedById() == null ? null : showUserService.find(assessmentRequest.updatedById());

		Assessment assessment = new Assessment();
		UpdateAssessmentService.fill(assessment, assessmentRequest, company, student, updatedBy);
		assessment.setCreatedBy(createdBy);

		return AssessmentResponse.from(assessmentRepository.saveAndFlush(assessment));
	}
}
