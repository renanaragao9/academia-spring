package br.com.academia.backend.service.measurementtype;

import br.com.academia.backend.dto.requests.MeasurementTypeRequest;
import br.com.academia.backend.dto.resources.MeasurementTypeResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.MeasurementType;
import br.com.academia.backend.repository.MeasurementTypeRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreMeasurementTypeService {

	private final MeasurementTypeRepository measurementTypeRepository;

	private final ShowCompanyService showCompanyService;

	public StoreMeasurementTypeService(
			MeasurementTypeRepository measurementTypeRepository,
			ShowCompanyService showCompanyService
		) {
			this.measurementTypeRepository = measurementTypeRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public MeasurementTypeResponse run(MeasurementTypeRequest measurementTypeRequest) {
		Company company = measurementTypeRequest.companyId() == null ? null : showCompanyService.find(measurementTypeRequest.companyId());

		MeasurementType measurementType = new MeasurementType();
		UpdateMeasurementTypeService.fill(measurementType, measurementTypeRequest, company);

		return MeasurementTypeResponse.from(measurementTypeRepository.saveAndFlush(measurementType));
	}
}
