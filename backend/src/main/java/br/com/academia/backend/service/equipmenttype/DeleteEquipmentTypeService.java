package br.com.academia.backend.service.equipmenttype;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteEquipmentTypeService {

	private final ShowEquipmentTypeService showEquipmentTypeService;

	public DeleteEquipmentTypeService(ShowEquipmentTypeService showEquipmentTypeService) {
		this.showEquipmentTypeService = showEquipmentTypeService;
	}

	@Transactional
	public void run(Long id) {
		showEquipmentTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
