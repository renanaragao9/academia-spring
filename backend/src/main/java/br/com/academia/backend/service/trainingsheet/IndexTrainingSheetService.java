package br.com.academia.backend.service.trainingsheet;

import java.util.List;

import br.com.academia.backend.dto.resources.TrainingSheetResponse;
import br.com.academia.backend.repository.TrainingSheetRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexTrainingSheetService {

	private final TrainingSheetRepository trainingSheetRepository;

	public IndexTrainingSheetService(TrainingSheetRepository trainingSheetRepository) {
		this.trainingSheetRepository = trainingSheetRepository;
	}

	@Transactional(readOnly = true)
	public List<TrainingSheetResponse> run() {
		return trainingSheetRepository.findAll().stream().map(TrainingSheetResponse::from).toList();
	}
}
