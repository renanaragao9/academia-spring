package br.com.academia.backend.service.exercise;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import br.com.academia.backend.dto.resources.CatalogImportResponse;
import br.com.academia.backend.dto.resources.ExerciseCatalogResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.EquipmentType;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.MuscleGroup;
import br.com.academia.backend.repository.EquipmentTypeRepository;
import br.com.academia.backend.repository.ExerciseRepository;
import br.com.academia.backend.repository.MuscleGroupRepository;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

@Service
public class ImportExerciseCatalogService {

	private static final List<String> PERMISSIONS = List.of(
			"exercises.create", "exercises.update",
			"muscle-groups.create", "muscle-groups.update",
			"equipment-types.create", "equipment-types.update");

	private final MuscleGroupRepository muscleGroupRepository;

	private final EquipmentTypeRepository equipmentTypeRepository;

	private final ExerciseRepository exerciseRepository;

	private final ShowCompanyService showCompanyService;

	private final JsonMapper jsonMapper;

	public ImportExerciseCatalogService(
			MuscleGroupRepository muscleGroupRepository,
			EquipmentTypeRepository equipmentTypeRepository,
			ExerciseRepository exerciseRepository,
			ShowCompanyService showCompanyService,
			JsonMapper jsonMapper
		) {
			this.muscleGroupRepository = muscleGroupRepository;
			this.equipmentTypeRepository = equipmentTypeRepository;
			this.exerciseRepository = exerciseRepository;
			this.showCompanyService = showCompanyService;
			this.jsonMapper = jsonMapper;
		}

	@Transactional
	public CatalogImportResponse run(Long requestedCompanyId) {
		Company company = showCompanyService.find(targetCompanyId(requestedCompanyId));
		ExerciseCatalogResponse catalog = preview();

		Map<String, MuscleGroup> muscleGroups = byName(muscleGroupRepository.findAllByCompanyId(company.getId()), MuscleGroup::getName);
		int newMuscleGroups = 0;
		for (ExerciseCatalogResponse.Item item : catalog.muscleGroups()) {
			MuscleGroup muscleGroup = muscleGroups.get(key(item.name()));
			if (muscleGroup == null) {
				muscleGroup = new MuscleGroup();
				muscleGroup.setCompany(company);
				newMuscleGroups++;
			}
			muscleGroup.setName(item.name());
			muscleGroup.setDescription(item.description());
			muscleGroups.put(key(item.name()), muscleGroupRepository.save(muscleGroup));
		}

		Map<String, EquipmentType> equipmentTypes = byName(equipmentTypeRepository.findAllByCompanyId(company.getId()), EquipmentType::getName);
		int newEquipmentTypes = 0;
		for (ExerciseCatalogResponse.Item item : catalog.equipmentTypes()) {
			EquipmentType equipmentType = equipmentTypes.get(key(item.name()));
			if (equipmentType == null) {
				equipmentType = new EquipmentType();
				equipmentType.setCompany(company);
				newEquipmentTypes++;
			}
			equipmentType.setName(item.name());
			equipmentType.setDescription(item.description());
			equipmentTypes.put(key(item.name()), equipmentTypeRepository.save(equipmentType));
		}

		Map<String, Exercise> exercises = byName(exerciseRepository.findAllByCompanyId(company.getId()), Exercise::getName);
		int newExercises = 0;
		for (ExerciseCatalogResponse.ExerciseItem item : catalog.exercises()) {
			Exercise exercise = exercises.get(key(item.name()));
			if (exercise == null) {
				exercise = new Exercise();
				exercise.setCompany(company);
				newExercises++;
			}
			exercise.setName(item.name());
			exercise.setMuscleGroup(muscleGroups.get(key(item.muscleGroup())));
			exercise.setEquipmentType(equipmentTypes.get(key(item.equipmentType())));
			if (exercise.getImagePath() == null) {
				exercise.setImagePath(item.image());
			}
			if (exercise.getGifPath() == null) {
				exercise.setGifPath(item.gif());
			}
			exerciseRepository.save(exercise);
		}

		return new CatalogImportResponse(
				count(newMuscleGroups, catalog.muscleGroups().size()),
				count(newEquipmentTypes, catalog.equipmentTypes().size()),
				count(newExercises, catalog.exercises().size()));
	}

	private Long targetCompanyId(Long requestedCompanyId) {
		var restricted = CurrentUser.restricted();
		if (restricted.isPresent() && !restricted.get().permissions().containsAll(PERMISSIONS)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para importar o catálogo.");
		}

		Long companyId = restricted.isPresent()
				? restricted.get().companyId()
				: requestedCompanyId != null ? requestedCompanyId : CurrentUser.get().map(user -> user.companyId()).orElse(null);
		if (companyId == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe a empresa que receberá o catálogo.");
		}

		return companyId;
	}

	public ExerciseCatalogResponse preview() {
		try (InputStream input = new ClassPathResource("catalog/exercise-catalog.json").getInputStream()) {
			return jsonMapper.readValue(input, ExerciseCatalogResponse.class);
		} catch (IOException e) {
			throw new IllegalStateException("Catálogo de exercícios indisponível.", e);
		}
	}

	private static <T> Map<String, T> byName(List<T> records, Function<T, String> name) {
		return records.stream().collect(Collectors.toMap(record -> key(name.apply(record)), Function.identity(), (first, second) -> first));
	}

	private static String key(String name) {
		return name.trim().toLowerCase();
	}

	private static CatalogImportResponse.Count count(int created, int total) {
		return new CatalogImportResponse.Count(created, total - created);
	}
}
