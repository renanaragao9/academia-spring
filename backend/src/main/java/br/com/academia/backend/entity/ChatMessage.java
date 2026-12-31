package br.com.academia.backend.entity;

import java.time.LocalDateTime;

import br.com.academia.backend.tenant.TenantEntityListener;
import br.com.academia.backend.tenant.TenantRoot;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@EntityListeners(TenantEntityListener.class)
@Filter(name = "tenant")
@Table(name = "chat_messages")
@Getter
@Setter
public class ChatMessage implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "company_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Company company;

	@Column(nullable = false, updatable = false)
	private Long studentId;

	@Column(updatable = false)
	private Long userId;

	@Column(nullable = false, updatable = false)
	private boolean fromStaff;

	@Column(nullable = false, length = 2000)
	private String content;

	@Column(nullable = true)
	private LocalDateTime readAt;

	@Column(updatable = false)
	private Long replyToId;

	@Column(nullable = true, length = 500)
	private String gifUrl;

	@Column(nullable = true, length = 16)
	private String staffReaction;

	@Column(nullable = true, length = 16)
	private String studentReaction;

	@Column(nullable = false, updatable = false)
	private boolean forwarded;

	@Column(nullable = true)
	private LocalDateTime editedAt;

	@Column(nullable = true)
	private LocalDateTime deletedAt;

	@CreationTimestamp
	@Column(nullable = false, updatable = false)
	@Setter(AccessLevel.NONE)
	private LocalDateTime createdAt;
}
