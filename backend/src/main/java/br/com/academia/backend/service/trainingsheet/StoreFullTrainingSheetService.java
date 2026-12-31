package br.com.academia.backend.service.trainingsheet;



import br.com.academia.backend.dto.requests.FullTrainingSheetRequest;
import br.com.academia.backend.dto.requests.TrainingSheetRequest;
import br.com.academia.backend.dto.resources.FullTrainingSheetResponse;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.repository.TrainingSheetRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreFullTrainingSheetService {

	private final TrainingSheetRepository trainingSheetRepository;
	private final ShowCompanyService showCompanyService;
	private final ShowStudentService showStudentService;
	private final ShowUserService showUserService;
	private final SyncTrainingSheetDivisionsService syncTrainingSheetDivisionsService;

	public StoreFullTrainingSheetService(
			TrainingSheetRepository trainingSheetRepository,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService,
			SyncTrainingSheetDivisionsService syncTrainingSheetDivisionsService
	) {
		this.trainingSheetRepository = trainingSheetRepository;
		this.showCompanyService = showCompanyService;
		this.showStudentService = showStudentService;
		this.showUserService = showUserService;
		this.syncTrainingSheetDivisionsService = syncTrainingSheetDivisionsService;
	}

	@Transactional
	public FullTrainingSheetResponse run(FullTrainingSheetRequest request) {
		TrainingSheet trainingSheet = new TrainingSheet();

		UpdateTrainingSheetService.fill(
				trainingSheet,
				new TrainingSheetRequest(
						request.name(), request.startDate(), request.endDate(), request.isActive(),
						request.studentId(), request.companyId()),
				request.companyId() == null ? null : showCompanyService.find(request.companyId()),
				showStudentService.find(request.studentId()),
				null);

				trainingSheet.setCreatedBy(showUserService.current());
		trainingSheetRepository.saveAndFlush(trainingSheet);

		return syncTrainingSheetDivisionsService.run(trainingSheet, request.divisions());
	}
}
