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
	name = "expenses",
	indexes = {
		@Index(columnList = "company_id"),
		@Index(columnList = "expense_type_id"),
		@Index(columnList = "user_id"),
		@Index(columnList = "status"),
		@Index(columnList = "date_maturity"),
		@Index(columnList = "deleted_at"),
		@Index(columnList = "status, date_maturity")
	}
)
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class Expense implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false)
	private String type;

	@Column(nullable = false)
	private String status;

	@Column(nullable = true, columnDefinition = "text")
	private String description;

	@Column(nullable = false)
	private LocalDate dateMaturity;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal totalAmount;

	@Column(nullable = true)
	private LocalDate datePayment;

	@Column(nullable = true, precision = 10, scale = 2)
	private BigDecimal amountPaid;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "expense_type_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private ExpenseType expenseType;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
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
