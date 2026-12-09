package br.com.academia.backend.service.measurementtype;

import br.com.academia.backend.dto.resources.MeasurementTypeResponse;
import br.com.academia.backend.entity.MeasurementType;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.MeasurementTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowMeasurementTypeService {

	private final MeasurementTypeRepository measurementTypeRepository;

	public ShowMeasurementTypeService(MeasurementTypeRepository measurementTypeRepository) {
		this.measurementTypeRepository = measurementTypeRepository;
	}

	@Transactional(readOnly = true)
	public MeasurementTypeResponse run(Long id) {
		return MeasurementTypeResponse.from(find(id));
	}

	public MeasurementType find(Long id) {
		return measurementTypeRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("MeasurementType", id));
	}
}
