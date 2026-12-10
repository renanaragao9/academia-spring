package br.com.academia.backend.service.trainingdivision;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteTrainingDivisionService {

	private final ShowTrainingDivisionService showTrainingDivisionService;

	public DeleteTrainingDivisionService(ShowTrainingDivisionService showTrainingDivisionService) {
		this.showTrainingDivisionService = showTrainingDivisionService;
	}

	@Transactional
	public void run(Long id) {
		showTrainingDivisionService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
