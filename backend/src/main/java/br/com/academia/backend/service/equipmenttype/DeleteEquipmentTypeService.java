package br.com.academia.backend.service.equipmenttype;

import java.time.LocalDateTime;

import br.com.academia.backend.repository.ExerciseRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DeleteEquipmentTypeService {

	private final ShowEquipmentTypeService showEquipmentTypeService;

	private final ExerciseRepository exerciseRepository;

	public DeleteEquipmentTypeService(
			ShowEquipmentTypeService showEquipmentTypeService,
			ExerciseRepository exerciseRepository
	) {
		this.showEquipmentTypeService = showEquipmentTypeService;
		this.exerciseRepository = exerciseRepository;
	}

	@Transactional
	public void run(Long id) {
		if (exerciseRepository.existsByEquipmentTypeId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Equipamento usado em exercícios. Desative em vez de apagar.");
		}
		showEquipmentTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
