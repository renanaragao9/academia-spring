package br.com.academia.backend.service.equipmenttype;

import java.util.List;

import br.com.academia.backend.dto.resources.EquipmentTypeResponse;
import br.com.academia.backend.repository.EquipmentTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexEquipmentTypeService {

	private final EquipmentTypeRepository equipmentTypeRepository;

	public IndexEquipmentTypeService(EquipmentTypeRepository equipmentTypeRepository) {
		this.equipmentTypeRepository = equipmentTypeRepository;
	}

	@Transactional(readOnly = true)
	public List<EquipmentTypeResponse> run() {
		return equipmentTypeRepository.findAll().stream().map(EquipmentTypeResponse::from).toList();
	}
}
