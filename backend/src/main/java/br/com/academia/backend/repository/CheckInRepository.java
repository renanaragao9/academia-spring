package br.com.academia.backend.repository;

import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.CheckIn;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CheckInRepository extends JpaRepository<CheckIn, Long> {

	List<CheckIn> findTop60ByStudentIdOrderByCreatedAtDesc(Long studentId);

	Optional<CheckIn> findFirstByStudentIdOrderByCreatedAtDesc(Long studentId);
}
