package br.com.academia.backend.repository;

import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.TrainingSheetDraft;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingSheetDraftRepository extends JpaRepository<TrainingSheetDraft, Long> {

	List<TrainingSheetDraft> findByCreatedByIdOrderByUpdatedAtDesc(Long userId);

	Optional<TrainingSheetDraft> findByIdAndCreatedById(Long id, Long userId);
}
