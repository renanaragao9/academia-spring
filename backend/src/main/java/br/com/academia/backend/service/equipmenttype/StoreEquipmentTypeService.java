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
public class StoreEquipmentTypeService {

	private final EquipmentTypeRepository equipmentTypeRepository;

	private final ShowCompanyService showCompanyService;

	public StoreEquipmentTypeService(
			EquipmentTypeRepository equipmentTypeRepository,
			ShowCompanyService showCompanyService
		) {
			this.equipmentTypeRepository = equipmentTypeRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public EquipmentTypeResponse run(EquipmentTypeRequest equipmentTypeRequest) {
		Company company = equipmentTypeRequest.companyId() == null ? null : showCompanyService.find(equipmentTypeRequest.companyId());

		EquipmentType equipmentType = new EquipmentType();
		UpdateEquipmentTypeService.fill(equipmentType, equipmentTypeRequest, company);

		return EquipmentTypeResponse.from(equipmentTypeRepository.saveAndFlush(equipmentType));
	}
}
