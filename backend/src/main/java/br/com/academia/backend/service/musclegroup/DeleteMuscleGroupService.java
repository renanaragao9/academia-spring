package br.com.academia.backend.service.musclegroup;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteMuscleGroupService {

	private final ShowMuscleGroupService showMuscleGroupService;

	public DeleteMuscleGroupService(ShowMuscleGroupService showMuscleGroupService) {
		this.showMuscleGroupService = showMuscleGroupService;
	}

	@Transactional
	public void run(Long id) {
		showMuscleGroupService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
