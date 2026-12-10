package br.com.academia.backend.service.trainingsheetdivision;

import java.util.List;

import br.com.academia.backend.dto.resources.TrainingSheetDivisionResponse;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexTrainingSheetDivisionService {

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	public IndexTrainingSheetDivisionService(TrainingSheetDivisionRepository trainingSheetDivisionRepository) {
		this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
	}

	@Transactional(readOnly = true)
	public List<TrainingSheetDivisionResponse> run() {
		return trainingSheetDivisionRepository.findAll().stream().map(TrainingSheetDivisionResponse::from).toList();
	}
}
