package br.com.academia.backend.service.trainingsheet;

import br.com.academia.backend.dto.requests.FullTrainingSheetRequest;
import br.com.academia.backend.dto.resources.FullTrainingSheetResponse;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingExerciseRepository;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;
import br.com.academia.backend.service.exercise.ShowExerciseService;
import br.com.academia.backend.service.trainingdivision.ShowTrainingDivisionService;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SyncTrainingSheetDivisionsService {
	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;
	private final TrainingExerciseRepository trainingExerciseRepository;
	private final ShowTrainingDivisionService showTrainingDivisionService;
	private final ShowExerciseService showExerciseService;

	public SyncTrainingSheetDivisionsService(
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			TrainingExerciseRepository trainingExerciseRepository,
			ShowTrainingDivisionService showTrainingDivisionService,
			ShowExerciseService showExerciseService
	) {
		this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
		this.trainingExerciseRepository = trainingExerciseRepository;
		this.showTrainingDivisionService = showTrainingDivisionService;
		this.showExerciseService = showExerciseService;
	}

	@Transactional
	public FullTrainingSheetResponse run(TrainingSheet trainingSheet, List<FullTrainingSheetRequest.Division> requests) {
		Map<Long, TrainingSheetDivision> oldDivisions = new LinkedHashMap<>();
		trainingSheetDivisionRepository.findByTrainingSheetId(trainingSheet.getId())
				.forEach(division -> oldDivisions.put(division.getId(), division));
		Map<Long, TrainingExercise> oldExercises = new LinkedHashMap<>();
		if (!oldDivisions.isEmpty()) {
			trainingExerciseRepository.findByTrainingSheetDivisionIdIn(oldDivisions.keySet())
					.forEach(exercise -> oldExercises.put(exercise.getId(), exercise));
		}

		List<TrainingSheetDivision> divisions = new ArrayList<>();
		List<TrainingExercise> exercises = new ArrayList<>();
		for (int divisionIndex = 0; divisionIndex < requests.size(); divisionIndex++) {
			FullTrainingSheetRequest.Division request = requests.get(divisionIndex);
			TrainingSheetDivision division = request.id() == null ? new TrainingSheetDivision() : oldDivisions.remove(request.id());
			if (division == null) {
				throw new NotFoundException("TrainingSheetDivision", request.id());
			}
			division.setTrainingSheet(trainingSheet);
			division.setTrainingDivision(showTrainingDivisionService.find(request.trainingDivisionId()));
			division.setOrder(request.order() != null ? request.order() : (short) (divisionIndex + 1));
			divisions.add(trainingSheetDivisionRepository.saveAndFlush(division));

			List<FullTrainingSheetRequest.Exercise> exerciseRequests = request.exercises() == null ? List.of() : request.exercises();
			for (int exerciseIndex = 0; exerciseIndex < exerciseRequests.size(); exerciseIndex++) {
				FullTrainingSheetRequest.Exercise item = exerciseRequests.get(exerciseIndex);
				TrainingExercise exercise = item.id() == null ? new TrainingExercise() : oldExercises.remove(item.id());
				if (exercise == null) {
					throw new NotFoundException("TrainingExercise", item.id());
				}
				exercise.setTrainingSheetDivision(division);
				exercise.setExercise(showExerciseService.find(item.exerciseId()));
				exercise.setRepetitions(item.repetitions() != null ? item.repetitions() : "10");
				exercise.setSeries(item.series() != null ? item.series() : (short) 3);
				exercise.setObservation(item.observation());
				exercise.setLoad(item.load());
				exercise.setRestSeconds(item.restSeconds());
				exercise.setOrder(item.order() != null ? item.order() : (short) (exerciseIndex + 1));
				exercises.add(trainingExerciseRepository.saveAndFlush(exercise));
			}
		}

		trainingExerciseRepository.deleteAll(oldExercises.values());
		trainingExerciseRepository.flush();
		trainingSheetDivisionRepository.deleteAll(oldDivisions.values());
		return FullTrainingSheetResponse.from(trainingSheet, divisions, exercises);
	}
}
