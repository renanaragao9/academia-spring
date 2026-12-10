package br.com.academia.backend.service.trainingsheetdivision;

import br.com.academia.backend.dto.resources.TrainingSheetDivisionResponse;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowTrainingSheetDivisionService {

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	public ShowTrainingSheetDivisionService(TrainingSheetDivisionRepository trainingSheetDivisionRepository) {
		this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
	}

	@Transactional(readOnly = true)
	public TrainingSheetDivisionResponse run(Long id) {
		return TrainingSheetDivisionResponse.from(find(id));
	}

	public TrainingSheetDivision find(Long id) {
		return trainingSheetDivisionRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("TrainingSheetDivision", id));
	}
}
