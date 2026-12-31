package br.com.academia.backend.repository;

import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.AssessmentDraft;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AssessmentDraftRepository extends JpaRepository<AssessmentDraft, Long> {

	List<AssessmentDraft> findByCreatedByIdOrderByUpdatedAtDesc(Long userId);

	Optional<AssessmentDraft> findByIdAndCreatedById(Long id, Long userId);
}
