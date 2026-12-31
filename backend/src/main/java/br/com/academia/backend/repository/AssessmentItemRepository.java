package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.AssessmentItem;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AssessmentItemRepository extends JpaRepository<AssessmentItem, Long> {

	List<AssessmentItem> findByAssessmentId(Long assessmentId);

	boolean existsByMeasurementTypeId(Long measurementTypeId);
}
