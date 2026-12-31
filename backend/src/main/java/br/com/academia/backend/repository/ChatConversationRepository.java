package br.com.academia.backend.repository;

import java.util.Optional;

import br.com.academia.backend.entity.ChatConversation;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {

	Optional<ChatConversation> findByIdAndCompanyId(Long studentId, Long companyId);
}
