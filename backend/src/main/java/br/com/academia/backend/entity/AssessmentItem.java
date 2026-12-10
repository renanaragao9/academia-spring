package br.com.academia.backend.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import br.com.academia.backend.tenant.TenantEntityListener;
import br.com.academia.backend.tenant.TenantOwned;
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
@Filter(name = "tenant", condition = "assessment_id in (select a.id from assessments a where a.company_id = :companyId or a.company_id is null)")
@Table(
	name = "assessment_items",
	indexes = {
		@Index(columnList = "assessment_id"),
		@Index(columnList = "measurement_type_id"),
		@Index(columnList = "deleted_at")
	}
)
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class AssessmentItem implements TenantOwned {

	@Override
	public Long tenantCompanyId() {
		return assessment.tenantCompanyId();
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = true, length = 20)
	private String unit;

	@Column(nullable = true, columnDefinition = "text")
	private String notes;

	@Column(nullable = false, precision = 8, scale = 2)
	private BigDecimal value;

	@Column(name = "\"order\"", nullable = false)
	private Integer order = 0;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "assessment_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Assessment assessment;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "measurement_type_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private MeasurementType measurementType;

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
