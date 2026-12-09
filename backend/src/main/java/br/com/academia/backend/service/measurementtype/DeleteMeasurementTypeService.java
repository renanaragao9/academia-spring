package br.com.academia.backend.service.measurementtype;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteMeasurementTypeService {

	private final ShowMeasurementTypeService showMeasurementTypeService;

	public DeleteMeasurementTypeService(ShowMeasurementTypeService showMeasurementTypeService) {
		this.showMeasurementTypeService = showMeasurementTypeService;
	}

	@Transactional
	public void run(Long id) {
		showMeasurementTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
