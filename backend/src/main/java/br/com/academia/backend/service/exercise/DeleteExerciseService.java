package br.com.academia.backend.service.exercise;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteExerciseService {

	private final ShowExerciseService showExerciseService;

	public DeleteExerciseService(ShowExerciseService showExerciseService) {
		this.showExerciseService = showExerciseService;
	}

	@Transactional
	public void run(Long id) {
		showExerciseService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
