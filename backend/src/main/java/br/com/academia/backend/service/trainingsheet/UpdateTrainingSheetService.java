package br.com.academia.backend.service.trainingsheet;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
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
public class UpdateTrainingSheetService {

	private final TrainingSheetRepository trainingSheetRepository;

	private final ShowTrainingSheetService showTrainingSheetService;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowUserService showUserService;

	public UpdateTrainingSheetService(
			TrainingSheetRepository trainingSheetRepository,
			ShowTrainingSheetService showTrainingSheetService,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService
		) {
			this.trainingSheetRepository = trainingSheetRepository;
			this.showTrainingSheetService = showTrainingSheetService;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showUserService = showUserService;
		}

	@Transactional
	public TrainingSheetResponse run(Long id, TrainingSheetRequest trainingSheetRequest) {
		TrainingSheet trainingSheet = showTrainingSheetService.find(id);
		Company company = trainingSheetRequest.companyId() == null ? null : showCompanyService.find(trainingSheetRequest.companyId());
		Student student = showStudentService.find(trainingSheetRequest.studentId());
		User updatedBy = showUserService.current();

		fill(trainingSheet, trainingSheetRequest, company, student, updatedBy);

		return TrainingSheetResponse.from(trainingSheetRepository.saveAndFlush(trainingSheet));
	}

	static void fill(
		TrainingSheet trainingSheet,
		TrainingSheetRequest trainingSheetRequest,
		Company company,
		Student student,
		User updatedBy
	) {
		if (trainingSheetRequest.startDate() != null && trainingSheetRequest.endDate() != null
				&& trainingSheetRequest.endDate().isBefore(trainingSheetRequest.startDate())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O fim da ficha não pode ser antes do início.");
		}
		trainingSheet.setName(trainingSheetRequest.name());
		trainingSheet.setStartDate(trainingSheetRequest.startDate());
		trainingSheet.setEndDate(trainingSheetRequest.endDate());

		if (trainingSheetRequest.isActive() != null) {
			trainingSheet.setActive(trainingSheetRequest.isActive());
		}

		trainingSheet.setStudent(student);
		trainingSheet.setUpdatedBy(updatedBy);

		if (company != null) {
			trainingSheet.setCompany(company);
		}
	}
}
