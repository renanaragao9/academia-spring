package br.com.academia.backend.service.musclegroup;

import java.time.LocalDateTime;

import br.com.academia.backend.repository.ExerciseRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DeleteMuscleGroupService {

	private final ShowMuscleGroupService showMuscleGroupService;

	private final ExerciseRepository exerciseRepository;

	public DeleteMuscleGroupService(
			ShowMuscleGroupService showMuscleGroupService,
			ExerciseRepository exerciseRepository
	) {
		this.showMuscleGroupService = showMuscleGroupService;
		this.exerciseRepository = exerciseRepository;
	}

	@Transactional
	public void run(Long id) {
		if (exerciseRepository.existsByMuscleGroupId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Grupo muscular usado em exercícios. Desative em vez de apagar.");
		}
		showMuscleGroupService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
