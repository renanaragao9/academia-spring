package br.com.academia.backend.repository;

import java.util.Collection;
import java.util.List;

import br.com.academia.backend.entity.ChatAttachment;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatAttachmentRepository extends JpaRepository<ChatAttachment, Long> {

	List<ChatAttachment> findByMessageIdInOrderById(Collection<Long> messageIds);
}
