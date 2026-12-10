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
public class UpdateMeasurementTypeService {

	private final MeasurementTypeRepository measurementTypeRepository;

	private final ShowMeasurementTypeService showMeasurementTypeService;

	private final ShowCompanyService showCompanyService;

	public UpdateMeasurementTypeService(
			MeasurementTypeRepository measurementTypeRepository,
			ShowMeasurementTypeService showMeasurementTypeService,
			ShowCompanyService showCompanyService
		) {
			this.measurementTypeRepository = measurementTypeRepository;
			this.showMeasurementTypeService = showMeasurementTypeService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public MeasurementTypeResponse run(Long id, MeasurementTypeRequest measurementTypeRequest) {
		MeasurementType measurementType = showMeasurementTypeService.find(id);
		Company company = measurementTypeRequest.companyId() == null ? null : showCompanyService.find(measurementTypeRequest.companyId());

		fill(measurementType, measurementTypeRequest, company);

		return MeasurementTypeResponse.from(measurementTypeRepository.saveAndFlush(measurementType));
	}

	static void fill(MeasurementType measurementType, MeasurementTypeRequest measurementTypeRequest, Company company) {
		measurementType.setName(measurementTypeRequest.name());
		measurementType.setDescription(measurementTypeRequest.description());

		if (measurementTypeRequest.isActive() != null) {
			measurementType.setActive(measurementTypeRequest.isActive());
		}

		if (company != null) {
			measurementType.setCompany(company);
		}
	}
}
