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
public class UpdateExerciseService {

	private final ExerciseRepository exerciseRepository;

	private final ShowExerciseService showExerciseService;

	private final ShowCompanyService showCompanyService;

	private final ShowEquipmentTypeService showEquipmentTypeService;

	private final ShowMuscleGroupService showMuscleGroupService;

	public UpdateExerciseService(
			ExerciseRepository exerciseRepository,
			ShowExerciseService showExerciseService,
			ShowCompanyService showCompanyService,
			ShowEquipmentTypeService showEquipmentTypeService,
			ShowMuscleGroupService showMuscleGroupService
		) {
			this.exerciseRepository = exerciseRepository;
			this.showExerciseService = showExerciseService;
			this.showCompanyService = showCompanyService;
			this.showEquipmentTypeService = showEquipmentTypeService;
			this.showMuscleGroupService = showMuscleGroupService;
		}

	@Transactional
	public ExerciseResponse run(Long id, ExerciseRequest exerciseRequest) {
		Exercise exercise = showExerciseService.find(id);
		Company company = exerciseRequest.companyId() == null ? null : showCompanyService.find(exerciseRequest.companyId());
		EquipmentType equipmentType = showEquipmentTypeService.find(exerciseRequest.equipmentTypeId());
		MuscleGroup muscleGroup = showMuscleGroupService.find(exerciseRequest.muscleGroupId());

		fill(exercise, exerciseRequest, company, equipmentType, muscleGroup);

		return ExerciseResponse.from(exerciseRepository.saveAndFlush(exercise));
	}

	static void fill(
		Exercise exercise,
		ExerciseRequest exerciseRequest,
		Company company,
		EquipmentType equipmentType,
		MuscleGroup muscleGroup
	) {
		exercise.setName(exerciseRequest.name());
		if (exerciseRequest.imagePath() != null) {
			exercise.setImagePath(exerciseRequest.imagePath());
		}
		if (exerciseRequest.gifPath() != null) {
			exercise.setGifPath(exerciseRequest.gifPath());
		}
		exercise.setVideoPath(exerciseRequest.videoPath());
		exercise.setDescription(exerciseRequest.description());
		if (exerciseRequest.isActive() != null) {
			exercise.setActive(exerciseRequest.isActive());
		}
		exercise.setEquipmentType(equipmentType);
		exercise.setMuscleGroup(muscleGroup);
		if (company != null) {
			exercise.setCompany(company);
		}
	}
}
