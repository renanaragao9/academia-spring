package br.com.academia.backend.service.trainingexercise;

import br.com.academia.backend.dto.resources.TrainingExerciseResponse;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingExerciseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowTrainingExerciseService {

	private final TrainingExerciseRepository trainingExerciseRepository;

	public ShowTrainingExerciseService(TrainingExerciseRepository trainingExerciseRepository) {
		this.trainingExerciseRepository = trainingExerciseRepository;
	}

	@Transactional(readOnly = true)
	public TrainingExerciseResponse run(Long id) {
		return TrainingExerciseResponse.from(find(id));
	}

	public TrainingExercise find(Long id) {
		return trainingExerciseRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("TrainingExercise", id));
	}
}
