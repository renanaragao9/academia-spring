package br.com.academia.backend.service.trainingdivision;

import br.com.academia.backend.dto.resources.TrainingDivisionResponse;
import br.com.academia.backend.entity.TrainingDivision;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingDivisionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowTrainingDivisionService {

	private final TrainingDivisionRepository trainingDivisionRepository;

	public ShowTrainingDivisionService(TrainingDivisionRepository trainingDivisionRepository) {
		this.trainingDivisionRepository = trainingDivisionRepository;
	}

	@Transactional(readOnly = true)
	public TrainingDivisionResponse run(Long id) {
		return TrainingDivisionResponse.from(find(id));
	}

	public TrainingDivision find(Long id) {
		return trainingDivisionRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("TrainingDivision", id));
	}
}
