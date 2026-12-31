package br.com.academia.backend.service.measurementtype;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.AssessmentItemRepository;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteMeasurementTypeService {

	private final ShowMeasurementTypeService showMeasurementTypeService;
	private final AssessmentItemRepository assessmentItemRepository;

	public DeleteMeasurementTypeService(
			ShowMeasurementTypeService showMeasurementTypeService,
			AssessmentItemRepository assessmentItemRepository
	) {
		this.showMeasurementTypeService = showMeasurementTypeService;
		this.assessmentItemRepository = assessmentItemRepository;
	}

	@Transactional
	public void run(Long id) {
		if (assessmentItemRepository.existsByMeasurementTypeId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Tipo de medida usado em avaliações. Desative em vez de apagar.");
		}
		showMeasurementTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
