package br.com.academia.backend.service.trainingdivision;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteTrainingDivisionService {

	private final ShowTrainingDivisionService showTrainingDivisionService;
	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	public DeleteTrainingDivisionService(
			ShowTrainingDivisionService showTrainingDivisionService,
			TrainingSheetDivisionRepository trainingSheetDivisionRepository
	) {
		this.showTrainingDivisionService = showTrainingDivisionService;
		this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
	}

	@Transactional
	public void run(Long id) {
		if (trainingSheetDivisionRepository.existsByTrainingDivisionIdAndTrainingSheetDeletedAtIsNull(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Divisão usada em fichas de treino. Desative em vez de apagar.");
		}
		showTrainingDivisionService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
