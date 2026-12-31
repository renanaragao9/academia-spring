package br.com.academia.backend.entity;

import java.time.LocalDateTime;

import br.com.academia.backend.tenant.TenantEntityListener;
import br.com.academia.backend.tenant.TenantRoot;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import org.hibernate.annotations.Filter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@EntityListeners(TenantEntityListener.class)
@Filter(name = "tenant")
@Table(name = "chat_conversations")
@Getter
@Setter
public class ChatConversation implements TenantRoot {

	@Id
	@Column(name = "student_id")
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "company_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Company company;

	@Column(nullable = true)
	private Long pinnedMessageId;

	@Column(nullable = true)
	private LocalDateTime pinnedAt;

	@Column(nullable = true)
	private LocalDateTime archivedAt;

	@Column(nullable = false)
	private boolean markedUnread;
}
