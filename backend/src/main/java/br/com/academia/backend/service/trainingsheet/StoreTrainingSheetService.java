package br.com.academia.backend.service.trainingsheet;

import br.com.academia.backend.dto.requests.TrainingSheetRequest;
import br.com.academia.backend.dto.resources.TrainingSheetResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.TrainingSheetRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreTrainingSheetService {

	private final TrainingSheetRepository trainingSheetRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowUserService showUserService;

	public StoreTrainingSheetService(
			TrainingSheetRepository trainingSheetRepository,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService
		) {
			this.trainingSheetRepository = trainingSheetRepository;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showUserService = showUserService;
		}

	@Transactional
	public TrainingSheetResponse run(TrainingSheetRequest trainingSheetRequest) {
		Company company = trainingSheetRequest.companyId() == null ? null : showCompanyService.find(trainingSheetRequest.companyId());
		Student student = showStudentService.find(trainingSheetRequest.studentId());
		User createdBy = showUserService.current();

		TrainingSheet trainingSheet = new TrainingSheet();
		UpdateTrainingSheetService.fill(trainingSheet, trainingSheetRequest, company, student, null);
		trainingSheet.setCreatedBy(createdBy);

		return TrainingSheetResponse.from(trainingSheetRepository.saveAndFlush(trainingSheet));
	}
}
