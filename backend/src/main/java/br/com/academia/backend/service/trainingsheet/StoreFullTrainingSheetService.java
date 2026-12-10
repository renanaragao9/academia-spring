package br.com.academia.backend.service.trainingsheet;

import java.util.ArrayList;
import java.util.List;

import br.com.academia.backend.dto.requests.FullTrainingSheetRequest;
import br.com.academia.backend.dto.requests.TrainingSheetRequest;
import br.com.academia.backend.dto.resources.FullTrainingSheetResponse;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.TrainingDivision;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.repository.TrainingExerciseRepository;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;
import br.com.academia.backend.repository.TrainingSheetRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.exercise.ShowExerciseService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.trainingdivision.ShowTrainingDivisionService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreFullTrainingSheetService {

	private final TrainingSheetRepository trainingSheetRepository;

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	private final TrainingExerciseRepository trainingExerciseRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowUserService showUserService;

	private final ShowTrainingDivisionService showTrainingDivisionService;

	private final ShowExerciseService showExerciseService;

	public StoreFullTrainingSheetService(
			TrainingSheetRepository trainingSheetRepository,
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			TrainingExerciseRepository trainingExerciseRepository,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowUserService showUserService,
			ShowTrainingDivisionService showTrainingDivisionService,
			ShowExerciseService showExerciseService
		) {
			this.trainingSheetRepository = trainingSheetRepository;
			this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
			this.trainingExerciseRepository = trainingExerciseRepository;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showUserService = showUserService;
			this.showTrainingDivisionService = showTrainingDivisionService;
			this.showExerciseService = showExerciseService;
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

		List<TrainingSheetDivision> divisions = new ArrayList<>();
		List<TrainingExercise> exercises = new ArrayList<>();

		for (int divisionIndex = 0; divisionIndex < request.divisions().size(); divisionIndex++) {
			FullTrainingSheetRequest.Division divisionRequest = request.divisions().get(divisionIndex);
			TrainingDivision trainingDivision = showTrainingDivisionService.find(divisionRequest.trainingDivisionId());

			TrainingSheetDivision division = new TrainingSheetDivision();
			division.setTrainingSheet(trainingSheet);
			division.setTrainingDivision(trainingDivision);
			division.setOrder(divisionRequest.order() != null ? divisionRequest.order() : (short) (divisionIndex + 1));
			divisions.add(trainingSheetDivisionRepository.saveAndFlush(division));

			List<FullTrainingSheetRequest.Exercise> exerciseRequests =
					divisionRequest.exercises() == null ? List.of() : divisionRequest.exercises();

			for (int exerciseIndex = 0; exerciseIndex < exerciseRequests.size(); exerciseIndex++) {
				FullTrainingSheetRequest.Exercise exerciseRequest = exerciseRequests.get(exerciseIndex);
				Exercise exercise = showExerciseService.find(exerciseRequest.exerciseId());

				TrainingExercise trainingExercise = new TrainingExercise();
				trainingExercise.setTrainingSheetDivision(division);
				trainingExercise.setExercise(exercise);

				if (exerciseRequest.repetitions() != null) {
					trainingExercise.setRepetitions(exerciseRequest.repetitions());
				}

				trainingExercise.setObservation(exerciseRequest.observation());
				trainingExercise.setLoad(exerciseRequest.load());
				trainingExercise.setRestSeconds(exerciseRequest.restSeconds());

				if (exerciseRequest.series() != null) {
					trainingExercise.setSeries(exerciseRequest.series());
				}

				trainingExercise.setOrder(exerciseRequest.order() != null ? exerciseRequest.order() : (short) (exerciseIndex + 1));
				exercises.add(trainingExerciseRepository.saveAndFlush(trainingExercise));
			}
		}

		return FullTrainingSheetResponse.from(trainingSheet, divisions, exercises);
	}
}
