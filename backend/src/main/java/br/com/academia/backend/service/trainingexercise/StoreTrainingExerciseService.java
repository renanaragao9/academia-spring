package br.com.academia.backend.service.trainingexercise;

import br.com.academia.backend.dto.requests.TrainingExerciseRequest;
import br.com.academia.backend.dto.resources.TrainingExerciseResponse;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.repository.TrainingExerciseRepository;
import br.com.academia.backend.service.exercise.ShowExerciseService;
import br.com.academia.backend.service.trainingsheetdivision.ShowTrainingSheetDivisionService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreTrainingExerciseService {

	private final TrainingExerciseRepository trainingExerciseRepository;

	private final ShowTrainingSheetDivisionService showTrainingSheetDivisionService;

	private final ShowExerciseService showExerciseService;

	public StoreTrainingExerciseService(
			TrainingExerciseRepository trainingExerciseRepository,
			ShowTrainingSheetDivisionService showTrainingSheetDivisionService,
			ShowExerciseService showExerciseService
		) {
			this.trainingExerciseRepository = trainingExerciseRepository;
			this.showTrainingSheetDivisionService = showTrainingSheetDivisionService;
			this.showExerciseService = showExerciseService;
		}

	@Transactional
	public TrainingExerciseResponse run(TrainingExerciseRequest trainingExerciseRequest) {
		TrainingSheetDivision trainingSheetDivision = showTrainingSheetDivisionService.find(trainingExerciseRequest.trainingSheetDivisionId());
		Exercise exercise = showExerciseService.find(trainingExerciseRequest.exerciseId());

		TrainingExercise trainingExercise = new TrainingExercise();
		UpdateTrainingExerciseService.fill(trainingExercise, trainingExerciseRequest, trainingSheetDivision, exercise);

		return TrainingExerciseResponse.from(trainingExerciseRepository.saveAndFlush(trainingExercise));
	}
}
