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
public class UpdateTrainingSheetDivisionService {

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	private final ShowTrainingSheetDivisionService showTrainingSheetDivisionService;

	private final ShowTrainingSheetService showTrainingSheetService;

	private final ShowTrainingDivisionService showTrainingDivisionService;

	public UpdateTrainingSheetDivisionService(
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			ShowTrainingSheetDivisionService showTrainingSheetDivisionService,
			ShowTrainingSheetService showTrainingSheetService,
			ShowTrainingDivisionService showTrainingDivisionService
		) {
			this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
			this.showTrainingSheetDivisionService = showTrainingSheetDivisionService;
			this.showTrainingSheetService = showTrainingSheetService;
			this.showTrainingDivisionService = showTrainingDivisionService;
		}

	@Transactional
	public TrainingSheetDivisionResponse run(Long id, TrainingSheetDivisionRequest trainingSheetDivisionRequest) {
		TrainingSheetDivision trainingSheetDivision = showTrainingSheetDivisionService.find(id);
		TrainingSheet trainingSheet = showTrainingSheetService.find(trainingSheetDivisionRequest.trainingSheetId());
		TrainingDivision trainingDivision = showTrainingDivisionService.find(trainingSheetDivisionRequest.trainingDivisionId());

		fill(trainingSheetDivision, trainingSheetDivisionRequest, trainingSheet, trainingDivision);

		return TrainingSheetDivisionResponse.from(trainingSheetDivisionRepository.saveAndFlush(trainingSheetDivision));
	}

	static void fill(
		TrainingSheetDivision trainingSheetDivision,
		TrainingSheetDivisionRequest trainingSheetDivisionRequest,
		TrainingSheet trainingSheet,
		TrainingDivision trainingDivision
	) {
		if (trainingSheetDivisionRequest.order() != null) {
			trainingSheetDivision.setOrder(trainingSheetDivisionRequest.order());
		}

		trainingSheetDivision.setTrainingSheet(trainingSheet);
		trainingSheetDivision.setTrainingDivision(trainingDivision);
	}
}
