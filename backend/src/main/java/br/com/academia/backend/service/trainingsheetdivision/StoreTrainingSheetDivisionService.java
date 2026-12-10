package br.com.academia.backend.service.trainingsheetdivision;

import br.com.academia.backend.dto.requests.TrainingSheetDivisionRequest;
import br.com.academia.backend.dto.resources.TrainingSheetDivisionResponse;
import br.com.academia.backend.entity.TrainingDivision;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;
import br.com.academia.backend.service.trainingdivision.ShowTrainingDivisionService;
import br.com.academia.backend.service.trainingsheet.ShowTrainingSheetService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreTrainingSheetDivisionService {

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	private final ShowTrainingSheetService showTrainingSheetService;

	private final ShowTrainingDivisionService showTrainingDivisionService;

	public StoreTrainingSheetDivisionService(
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			ShowTrainingSheetService showTrainingSheetService,
			ShowTrainingDivisionService showTrainingDivisionService
		) {
			this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
			this.showTrainingSheetService = showTrainingSheetService;
			this.showTrainingDivisionService = showTrainingDivisionService;
		}

	@Transactional
	public TrainingSheetDivisionResponse run(TrainingSheetDivisionRequest trainingSheetDivisionRequest) {
		TrainingSheet trainingSheet = showTrainingSheetService.find(trainingSheetDivisionRequest.trainingSheetId());
		TrainingDivision trainingDivision = showTrainingDivisionService.find(trainingSheetDivisionRequest.trainingDivisionId());

		TrainingSheetDivision trainingSheetDivision = new TrainingSheetDivision();
		UpdateTrainingSheetDivisionService.fill(trainingSheetDivision, trainingSheetDivisionRequest, trainingSheet, trainingDivision);

		return TrainingSheetDivisionResponse.from(trainingSheetDivisionRepository.saveAndFlush(trainingSheetDivision));
	}
}
