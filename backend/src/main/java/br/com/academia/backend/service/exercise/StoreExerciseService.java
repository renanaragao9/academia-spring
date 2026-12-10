package br.com.academia.backend.service.exercise;

import br.com.academia.backend.dto.requests.ExerciseRequest;
import br.com.academia.backend.dto.resources.ExerciseResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.EquipmentType;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.MuscleGroup;
import br.com.academia.backend.repository.ExerciseRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.equipmenttype.ShowEquipmentTypeService;
import br.com.academia.backend.service.musclegroup.ShowMuscleGroupService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreExerciseService {

	private final ExerciseRepository exerciseRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowEquipmentTypeService showEquipmentTypeService;

	private final ShowMuscleGroupService showMuscleGroupService;

	public StoreExerciseService(
			ExerciseRepository exerciseRepository,
			ShowCompanyService showCompanyService,
			ShowEquipmentTypeService showEquipmentTypeService,
			ShowMuscleGroupService showMuscleGroupService
		) {
			this.exerciseRepository = exerciseRepository;
			this.showCompanyService = showCompanyService;
			this.showEquipmentTypeService = showEquipmentTypeService;
			this.showMuscleGroupService = showMuscleGroupService;
		}

	@Transactional
	public ExerciseResponse run(ExerciseRequest exerciseRequest) {
		Company company = exerciseRequest.companyId() == null ? null : showCompanyService.find(exerciseRequest.companyId());
		EquipmentType equipmentType = showEquipmentTypeService.find(exerciseRequest.equipmentTypeId());
		MuscleGroup muscleGroup = showMuscleGroupService.find(exerciseRequest.muscleGroupId());

		Exercise exercise = new Exercise();
		UpdateExerciseService.fill(exercise, exerciseRequest, company, equipmentType, muscleGroup);

		return ExerciseResponse.from(exerciseRepository.saveAndFlush(exercise));
	}
}
