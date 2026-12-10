package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.Assessment;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AssessmentRepository extends JpaRepository<Assessment, Long> {

	List<Assessment> findByStudentId(Long studentId);
}
