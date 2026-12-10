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
public class UpdateTrainingExerciseService {

	private final TrainingExerciseRepository trainingExerciseRepository;

	private final ShowTrainingExerciseService showTrainingExerciseService;

	private final ShowTrainingSheetDivisionService showTrainingSheetDivisionService;

	private final ShowExerciseService showExerciseService;

	public UpdateTrainingExerciseService(
			TrainingExerciseRepository trainingExerciseRepository,
			ShowTrainingExerciseService showTrainingExerciseService,
			ShowTrainingSheetDivisionService showTrainingSheetDivisionService,
			ShowExerciseService showExerciseService
		) {
			this.trainingExerciseRepository = trainingExerciseRepository;
			this.showTrainingExerciseService = showTrainingExerciseService;
			this.showTrainingSheetDivisionService = showTrainingSheetDivisionService;
			this.showExerciseService = showExerciseService;
		}

	@Transactional
	public TrainingExerciseResponse run(Long id, TrainingExerciseRequest trainingExerciseRequest) {
		TrainingExercise trainingExercise = showTrainingExerciseService.find(id);
		TrainingSheetDivision trainingSheetDivision = showTrainingSheetDivisionService.find(trainingExerciseRequest.trainingSheetDivisionId());
		Exercise exercise = showExerciseService.find(trainingExerciseRequest.exerciseId());

		fill(trainingExercise, trainingExerciseRequest, trainingSheetDivision, exercise);

		return TrainingExerciseResponse.from(trainingExerciseRepository.saveAndFlush(trainingExercise));
	}

	static void fill(
		TrainingExercise trainingExercise,
		TrainingExerciseRequest trainingExerciseRequest,
		TrainingSheetDivision trainingSheetDivision,
		Exercise exercise
	) {
		if (trainingExerciseRequest.repetitions() != null) {
			trainingExercise.setRepetitions(trainingExerciseRequest.repetitions());
		}
		trainingExercise.setObservation(trainingExerciseRequest.observation());
		trainingExercise.setLoad(trainingExerciseRequest.load());
		trainingExercise.setRestSeconds(trainingExerciseRequest.restSeconds());
		if (trainingExerciseRequest.series() != null) {
			trainingExercise.setSeries(trainingExerciseRequest.series());
		}
		if (trainingExerciseRequest.order() != null) {
			trainingExercise.setOrder(trainingExerciseRequest.order());
		}
		trainingExercise.setTrainingSheetDivision(trainingSheetDivision);
		trainingExercise.setExercise(exercise);
	}
}
