package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.TrainingSheet;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingSheetRepository extends JpaRepository<TrainingSheet, Long> {

	List<TrainingSheet> findByStudentId(Long studentId);
}
