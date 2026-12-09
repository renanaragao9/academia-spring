package br.com.academia.backend.service.measurementtype;

import java.util.List;

import br.com.academia.backend.dto.resources.MeasurementTypeResponse;
import br.com.academia.backend.repository.MeasurementTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexMeasurementTypeService {

	private final MeasurementTypeRepository measurementTypeRepository;

	public IndexMeasurementTypeService(MeasurementTypeRepository measurementTypeRepository) {
		this.measurementTypeRepository = measurementTypeRepository;
	}

	@Transactional(readOnly = true)
	public List<MeasurementTypeResponse> run() {
		return measurementTypeRepository.findAll().stream().map(MeasurementTypeResponse::from).toList();
	}
}
