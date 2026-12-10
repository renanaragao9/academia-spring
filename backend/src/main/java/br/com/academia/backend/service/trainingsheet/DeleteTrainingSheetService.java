package br.com.academia.backend.service.trainingsheet;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteTrainingSheetService {

	private final ShowTrainingSheetService showTrainingSheetService;

	public DeleteTrainingSheetService(ShowTrainingSheetService showTrainingSheetService) {
		this.showTrainingSheetService = showTrainingSheetService;
	}

	@Transactional
	public void run(Long id) {
		showTrainingSheetService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
