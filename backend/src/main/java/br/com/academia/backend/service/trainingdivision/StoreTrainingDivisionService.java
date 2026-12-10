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
public class StoreTrainingDivisionService {

	private final TrainingDivisionRepository trainingDivisionRepository;

	private final ShowCompanyService showCompanyService;

	public StoreTrainingDivisionService(
			TrainingDivisionRepository trainingDivisionRepository,
			ShowCompanyService showCompanyService
		) {
			this.trainingDivisionRepository = trainingDivisionRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public TrainingDivisionResponse run(TrainingDivisionRequest trainingDivisionRequest) {
		Company company = trainingDivisionRequest.companyId() == null ? null : showCompanyService.find(trainingDivisionRequest.companyId());

		TrainingDivision trainingDivision = new TrainingDivision();
		UpdateTrainingDivisionService.fill(trainingDivision, trainingDivisionRequest, company);

		return TrainingDivisionResponse.from(trainingDivisionRepository.saveAndFlush(trainingDivision));
	}
}
