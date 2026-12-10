package br.com.academia.backend.service.trainingdivision;

import br.com.academia.backend.dto.requests.TrainingDivisionRequest;
import br.com.academia.backend.dto.resources.TrainingDivisionResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.TrainingDivision;
import br.com.academia.backend.repository.TrainingDivisionRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateTrainingDivisionService {

	private final TrainingDivisionRepository trainingDivisionRepository;

	private final ShowTrainingDivisionService showTrainingDivisionService;

	private final ShowCompanyService showCompanyService;

	public UpdateTrainingDivisionService(
			TrainingDivisionRepository trainingDivisionRepository,
			ShowTrainingDivisionService showTrainingDivisionService,
			ShowCompanyService showCompanyService
		) {
			this.trainingDivisionRepository = trainingDivisionRepository;
			this.showTrainingDivisionService = showTrainingDivisionService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public TrainingDivisionResponse run(Long id, TrainingDivisionRequest trainingDivisionRequest) {
		TrainingDivision trainingDivision = showTrainingDivisionService.find(id);
		Company company = trainingDivisionRequest.companyId() == null ? null : showCompanyService.find(trainingDivisionRequest.companyId());

		fill(trainingDivision, trainingDivisionRequest, company);

		return TrainingDivisionResponse.from(trainingDivisionRepository.saveAndFlush(trainingDivision));
	}

	static void fill(TrainingDivision trainingDivision, TrainingDivisionRequest trainingDivisionRequest, Company company) {
		trainingDivision.setName(trainingDivisionRequest.name());
		trainingDivision.setDescription(trainingDivisionRequest.description());

		if (trainingDivisionRequest.isActive() != null) {
			trainingDivision.setActive(trainingDivisionRequest.isActive());
		}

		if (company != null) {
			trainingDivision.setCompany(company);
		}
	}
}
