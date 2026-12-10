package br.com.academia.backend.service.exercise;

import java.util.List;

import br.com.academia.backend.dto.resources.ExerciseResponse;
import br.com.academia.backend.repository.ExerciseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexExerciseService {

	private final ExerciseRepository exerciseRepository;

	public IndexExerciseService(ExerciseRepository exerciseRepository) {
		this.exerciseRepository = exerciseRepository;
	}

	@Transactional(readOnly = true)
	public List<ExerciseResponse> run() {
		return exerciseRepository.findAll().stream().map(ExerciseResponse::from).toList();
	}
}
