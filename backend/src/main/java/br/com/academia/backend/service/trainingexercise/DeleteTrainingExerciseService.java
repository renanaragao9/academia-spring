package br.com.academia.backend.service.trainingexercise;

import br.com.academia.backend.repository.TrainingExerciseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteTrainingExerciseService {

	private final TrainingExerciseRepository trainingExerciseRepository;

	private final ShowTrainingExerciseService showTrainingExerciseService;

	public DeleteTrainingExerciseService(
			TrainingExerciseRepository trainingExerciseRepository,
			ShowTrainingExerciseService showTrainingExerciseService
		) {
			this.trainingExerciseRepository = trainingExerciseRepository;
			this.showTrainingExerciseService = showTrainingExerciseService;
		}

	@Transactional
	public void run(Long id) {
		trainingExerciseRepository.delete(showTrainingExerciseService.find(id));
	}
}
