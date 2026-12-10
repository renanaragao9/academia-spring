package br.com.academia.backend.service.exercise;

import br.com.academia.backend.dto.resources.ExerciseResponse;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ExerciseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowExerciseService {

	private final ExerciseRepository exerciseRepository;

	public ShowExerciseService(ExerciseRepository exerciseRepository) {
		this.exerciseRepository = exerciseRepository;
	}

	@Transactional(readOnly = true)
	public ExerciseResponse run(Long id) {
		return ExerciseResponse.from(find(id));
	}

	public Exercise find(Long id) {
		return exerciseRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Exercise", id));
	}
}
