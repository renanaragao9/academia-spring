package br.com.academia.backend.service.trainingexercise;

import java.util.List;

import br.com.academia.backend.dto.resources.TrainingExerciseResponse;
import br.com.academia.backend.repository.TrainingExerciseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexTrainingExerciseService {

	private final TrainingExerciseRepository trainingExerciseRepository;

	public IndexTrainingExerciseService(TrainingExerciseRepository trainingExerciseRepository) {
		this.trainingExerciseRepository = trainingExerciseRepository;
	}

	@Transactional(readOnly = true)
	public List<TrainingExerciseResponse> run() {
		return trainingExerciseRepository.findAll().stream().map(TrainingExerciseResponse::from).toList();
	}
}
