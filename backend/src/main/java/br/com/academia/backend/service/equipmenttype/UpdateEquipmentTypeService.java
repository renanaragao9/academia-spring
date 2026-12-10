package br.com.academia.backend.service.equipmenttype;

import br.com.academia.backend.dto.requests.EquipmentTypeRequest;
import br.com.academia.backend.dto.resources.EquipmentTypeResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.EquipmentType;
import br.com.academia.backend.repository.EquipmentTypeRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateEquipmentTypeService {

	private final EquipmentTypeRepository equipmentTypeRepository;

	private final ShowEquipmentTypeService showEquipmentTypeService;

	private final ShowCompanyService showCompanyService;

	public UpdateEquipmentTypeService(
			EquipmentTypeRepository equipmentTypeRepository,
			ShowEquipmentTypeService showEquipmentTypeService,
			ShowCompanyService showCompanyService
		) {
			this.equipmentTypeRepository = equipmentTypeRepository;
			this.showEquipmentTypeService = showEquipmentTypeService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public EquipmentTypeResponse run(Long id, EquipmentTypeRequest equipmentTypeRequest) {
		EquipmentType equipmentType = showEquipmentTypeService.find(id);
		Company company = equipmentTypeRequest.companyId() == null ? null : showCompanyService.find(equipmentTypeRequest.companyId());

		fill(equipmentType, equipmentTypeRequest, company);

		return EquipmentTypeResponse.from(equipmentTypeRepository.saveAndFlush(equipmentType));
	}

	static void fill(EquipmentType equipmentType, EquipmentTypeRequest equipmentTypeRequest, Company company) {
		equipmentType.setName(equipmentTypeRequest.name());
		equipmentType.setDescription(equipmentTypeRequest.description());

		if (equipmentTypeRequest.isActive() != null) {
			equipmentType.setActive(equipmentTypeRequest.isActive());
		}

		if (company != null) {
			equipmentType.setCompany(company);
		}
	}
}
