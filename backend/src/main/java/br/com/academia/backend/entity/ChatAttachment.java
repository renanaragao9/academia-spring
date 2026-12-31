package br.com.academia.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "chat_attachments")
@Getter
@Setter
public class ChatAttachment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false, updatable = false)
	private Long messageId;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false, length = 100)
	private String mime;

	@Column(nullable = false)
	private long size;

	@Column(nullable = false)
	private String path;
}
