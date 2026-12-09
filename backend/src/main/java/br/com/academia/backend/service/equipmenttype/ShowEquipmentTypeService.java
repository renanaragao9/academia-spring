package br.com.academia.backend.service.equipmenttype;

import br.com.academia.backend.dto.resources.EquipmentTypeResponse;
import br.com.academia.backend.entity.EquipmentType;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.EquipmentTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowEquipmentTypeService {

	private final EquipmentTypeRepository equipmentTypeRepository;

	public ShowEquipmentTypeService(EquipmentTypeRepository equipmentTypeRepository) {
		this.equipmentTypeRepository = equipmentTypeRepository;
	}

	@Transactional(readOnly = true)
	public EquipmentTypeResponse run(Long id) {
		return EquipmentTypeResponse.from(find(id));
	}

	public EquipmentType find(Long id) {
		return equipmentTypeRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("EquipmentType", id));
	}
}
