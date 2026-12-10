package br.com.academia.backend.service.trainingsheet;

import java.util.List;

import br.com.academia.backend.dto.resources.FullTrainingSheetResponse;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.repository.TrainingExerciseRepository;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowFullTrainingSheetService {

	private final ShowTrainingSheetService showTrainingSheetService;

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	private final TrainingExerciseRepository trainingExerciseRepository;

	public ShowFullTrainingSheetService(
			ShowTrainingSheetService showTrainingSheetService,
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			TrainingExerciseRepository trainingExerciseRepository
		) {
			this.showTrainingSheetService = showTrainingSheetService;
			this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
			this.trainingExerciseRepository = trainingExerciseRepository;
		}

	@Transactional(readOnly = true)
	public FullTrainingSheetResponse run(Long id) {
		TrainingSheet trainingSheet = showTrainingSheetService.find(id);
		List<TrainingSheetDivision> divisions = trainingSheetDivisionRepository.findByTrainingSheetId(id);
		List<TrainingExercise> exercises = divisions.isEmpty()
				? List.of()
				: trainingExerciseRepository.findByTrainingSheetDivisionIdIn(divisions.stream().map(TrainingSheetDivision::getId).toList());

		return FullTrainingSheetResponse.from(trainingSheet, divisions, exercises);
	}
}
