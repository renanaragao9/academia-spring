package br.com.academia.backend.service.trainingsheetdivision;

import br.com.academia.backend.repository.TrainingSheetDivisionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteTrainingSheetDivisionService {

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	private final ShowTrainingSheetDivisionService showTrainingSheetDivisionService;

	public DeleteTrainingSheetDivisionService(
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			ShowTrainingSheetDivisionService showTrainingSheetDivisionService
		) {
			this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
			this.showTrainingSheetDivisionService = showTrainingSheetDivisionService;
		}

	@Transactional
	public void run(Long id) {
		trainingSheetDivisionRepository.delete(showTrainingSheetDivisionService.find(id));
	}
}
