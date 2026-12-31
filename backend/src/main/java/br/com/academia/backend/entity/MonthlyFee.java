package br.com.academia.backend.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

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
	name = "monthly_fees",
	indexes = {
		@Index(columnList = "company_id"),
		@Index(columnList = "student_id"),
		@Index(columnList = "payment_type_id"),
		@Index(columnList = "plan_type_id"),
		@Index(columnList = "start_date"),
		@Index(columnList = "end_date"),
		@Index(columnList = "deleted_at"),
		@Index(columnList = "student_id, start_date"),
		@Index(columnList = "student_id, end_date")
	}
)
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class MonthlyFee implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(unique = true, nullable = false, updatable = false)
	@Setter(AccessLevel.NONE)
	private UUID uuid = UUID.randomUUID();

	@Column(nullable = false, length = 20)
	private String status = "pending";

	@Column(nullable = true)
	private LocalDate datePayment;

	@Column(nullable = false)
	private LocalDate startDate;

	@Column(nullable = false)
	private LocalDate endDate;

	@Column(nullable = false)
	private LocalDate dueDate;

	@Column(nullable = false, precision = 8, scale = 2)
	private BigDecimal fullPayment;

	@Column(nullable = true, precision = 8, scale = 2)
	private BigDecimal discountPayment;

	@Column(nullable = true, precision = 8, scale = 2)
	private BigDecimal amountPaid;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "student_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private Student student;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "payment_type_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private PaymentType paymentType;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "plan_type_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private PlanType planType;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = true)
	@OnDelete(action = OnDeleteAction.SET_NULL)
	private User user;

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
