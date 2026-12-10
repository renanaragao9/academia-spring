package br.com.academia.backend.service.trainingsheet;

import br.com.academia.backend.dto.resources.TrainingSheetResponse;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingSheetRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowTrainingSheetService {

	private final TrainingSheetRepository trainingSheetRepository;

	public ShowTrainingSheetService(TrainingSheetRepository trainingSheetRepository) {
		this.trainingSheetRepository = trainingSheetRepository;
	}

	@Transactional(readOnly = true)
	public TrainingSheetResponse run(Long id) {
		return TrainingSheetResponse.from(find(id));
	}

	public TrainingSheet find(Long id) {
		return trainingSheetRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("TrainingSheet", id));
	}
}
