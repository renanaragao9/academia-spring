package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.TrainingSheetDivision;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingSheetDivisionRepository extends JpaRepository<TrainingSheetDivision, Long> {

	List<TrainingSheetDivision> findByTrainingSheetId(Long trainingSheetId);

	boolean existsByTrainingDivisionIdAndTrainingSheetDeletedAtIsNull(Long trainingDivisionId);
}
