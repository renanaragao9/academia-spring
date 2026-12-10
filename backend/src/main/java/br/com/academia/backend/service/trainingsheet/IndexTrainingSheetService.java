package br.com.academia.backend.service.trainingsheet;

import java.util.List;

import br.com.academia.backend.dto.resources.TrainingSheetResponse;
import br.com.academia.backend.entity.TrainingSheet;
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
	public List<TrainingSheetResponse> run(Long studentId) {
		List<TrainingSheet> trainingSheets = studentId == null
				? trainingSheetRepository.findAll()
				: trainingSheetRepository.findByStudentId(studentId);

		return trainingSheets.stream().map(TrainingSheetResponse::from).toList();
	}
}
