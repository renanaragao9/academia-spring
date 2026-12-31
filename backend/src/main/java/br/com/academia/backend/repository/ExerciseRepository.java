package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.Exercise;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

	List<Exercise> findAllByCompanyId(Long companyId);

	boolean existsByMuscleGroupId(Long muscleGroupId);

	boolean existsByEquipmentTypeId(Long equipmentTypeId);

}
