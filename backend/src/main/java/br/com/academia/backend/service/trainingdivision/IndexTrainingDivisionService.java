package br.com.academia.backend.service.trainingdivision;

import java.util.List;

import br.com.academia.backend.dto.resources.TrainingDivisionResponse;
import br.com.academia.backend.repository.TrainingDivisionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexTrainingDivisionService {

	private final TrainingDivisionRepository trainingDivisionRepository;

	public IndexTrainingDivisionService(TrainingDivisionRepository trainingDivisionRepository) {
		this.trainingDivisionRepository = trainingDivisionRepository;
	}

	@Transactional(readOnly = true)
	public List<TrainingDivisionResponse> run() {
		return trainingDivisionRepository.findAll().stream().map(TrainingDivisionResponse::from).toList();
	}
}
