package br.com.academia.backend.entity;

import java.math.BigDecimal;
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
	name = "students",
	indexes = {
		@Index(columnList = "company_id"),
		@Index(columnList = "code"),
		@Index(columnList = "email"),
		@Index(columnList = "responsible_id"),
		@Index(columnList = "status"),
		@Index(columnList = "is_active"),
		@Index(columnList = "deleted_at")
	}
)
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class Student implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private String code;

	@Column(nullable = true)
	private String email;

	@Column(nullable = true)
	private String phone;

	@Column(nullable = true)
	private String imagePath;

	@Column(nullable = true)
	private String gender;

	@Column(nullable = true)
	private String color;

	@Column(nullable = false)
	private String status = "active";

	@Column(nullable = false)
	private String password;

	@Column(nullable = true)
	private LocalDate birthDate;

	@Column(nullable = true)
	private LocalDate entryDate;

	@Column(nullable = true)
	private LocalDateTime lastAccessAt;

	@Column(nullable = true, precision = 5, scale = 2)
	private BigDecimal weight;

	@Column(nullable = true, precision = 5, scale = 2)
	private BigDecimal height;

	@Column(nullable = false)
	private boolean isActive = true;

	@Column(nullable = true, columnDefinition = "text")
	private String healthRestrictions;

	@Column(nullable = true)
	private String emergencyContactName;

	@Column(nullable = true, length = 40)
	private String emergencyContactPhone;

	@Column(nullable = true, length = 60)
	private String goal;

	@Column(nullable = true)
	private LocalDateTime lastCheckInAt;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "responsible_id", nullable = true)
	@OnDelete(action = OnDeleteAction.SET_NULL)
	private User responsible;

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
