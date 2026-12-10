package br.com.academia.backend.entity;

import java.time.LocalDate;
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
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@EntityListeners(TenantEntityListener.class)
@Filter(name = "tenant")
@Table(
	name = "training_sheets",
	indexes = {
		@Index(columnList = "company_id"),
		@Index(columnList = "student_id"),
		@Index(columnList = "created_by"),
		@Index(columnList = "is_active"),
		@Index(columnList = "deleted_at"),
		@Index(columnList = "student_id, is_active"),
		@Index(columnList = "student_id, start_date")
	}
)
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class TrainingSheet implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = true)
	private LocalDate startDate;

	@Column(nullable = true)
	private LocalDate endDate;

	@Column(nullable = false)
	private boolean isActive = true;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "student_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private Student student;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "created_by", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private User createdBy;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "updated_by", nullable = true)
	@OnDelete(action = OnDeleteAction.SET_NULL)
	private User updatedBy;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "company_id", nullable = true)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Company company;

	@CreationTimestamp
	@Column(nullable = true, updatable = false)
	@Setter(AccessLevel.NONE)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(nullable = true)
	@Setter(AccessLevel.NONE)
	private LocalDateTime updatedAt;

	@Column(nullable = true)
	private LocalDateTime deletedAt;
}
