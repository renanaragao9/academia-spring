package br.com.academia.backend.repository;

import java.util.Collection;
import java.util.List;

import br.com.academia.backend.entity.TrainingExercise;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingExerciseRepository extends JpaRepository<TrainingExercise, Long> {

	List<TrainingExercise> findByTrainingSheetDivisionIdIn(Collection<Long> trainingSheetDivisionIds);

	boolean existsByExerciseIdAndTrainingSheetDivisionTrainingSheetDeletedAtIsNull(Long exerciseId);
}
