package br.com.academia.backend.service.exercise;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.TrainingExerciseRepository;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteExerciseService {

	private final ShowExerciseService showExerciseService;
	private final TrainingExerciseRepository trainingExerciseRepository;

	public DeleteExerciseService(
			ShowExerciseService showExerciseService,
			TrainingExerciseRepository trainingExerciseRepository
	) {
		this.showExerciseService = showExerciseService;
		this.trainingExerciseRepository = trainingExerciseRepository;
	}

	@Transactional
	public void run(Long id) {
		if (trainingExerciseRepository.existsByExerciseIdAndTrainingSheetDivisionTrainingSheetDeletedAtIsNull(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Exercício usado em fichas de treino. Desative em vez de apagar.");
		}
		showExerciseService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
