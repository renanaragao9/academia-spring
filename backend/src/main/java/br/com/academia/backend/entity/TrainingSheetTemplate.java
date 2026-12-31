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
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@EntityListeners(TenantEntityListener.class)
@Filter(name = "tenant")
@Table(name = "training_sheet_templates")
@Getter
@Setter
public class TrainingSheetTemplate implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false, length = 120)
	private String name;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String payload;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "created_by", nullable = false)
	private User createdBy;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "company_id", nullable = true)
	private Company company;

	@CreationTimestamp
	@Column(nullable = true, updatable = false)
	@Setter(AccessLevel.NONE)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(nullable = true)
	@Setter(AccessLevel.NONE)
	private LocalDateTime updatedAt;
}
