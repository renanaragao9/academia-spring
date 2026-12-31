package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.TrainingSheetTemplate;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingSheetTemplateRepository extends JpaRepository<TrainingSheetTemplate, Long> {

	List<TrainingSheetTemplate> findAllByOrderByNameAsc();

	List<TrainingSheetTemplate> findByNameIgnoreCase(String name);
}
