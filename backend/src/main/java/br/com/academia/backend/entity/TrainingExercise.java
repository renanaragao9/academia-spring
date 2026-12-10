package br.com.academia.backend.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import br.com.academia.backend.tenant.TenantEntityListener;
import br.com.academia.backend.tenant.TenantOwned;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import org.hibernate.annotations.Filter;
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
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@EntityListeners(TenantEntityListener.class)
@Filter(name = "tenant", condition = "training_sheet_division_id in (select d.id from training_sheet_divisions d where d.training_sheet_id in (select t.id from training_sheets t where t.company_id = :companyId or t.company_id is null))")
@Table(
	name = "training_exercises",
	indexes = {
		@Index(columnList = "training_sheet_division_id"),
		@Index(columnList = "exercise_id"),
		@Index(columnList = "training_sheet_division_id, \"order\"")
	}
)
@Getter
@Setter
public class TrainingExercise implements TenantOwned {

	@Override
	public Long tenantCompanyId() {
		return trainingSheetDivision.tenantCompanyId();
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false)
	private String repetitions = "10";

	@Column(nullable = true, columnDefinition = "text")
	private String observation;

	@Column(nullable = true, precision = 6, scale = 2)
	private BigDecimal load;

	@Column(nullable = true)
	private Short restSeconds;

	@Column(nullable = false)
	private Short series = 3;

	@Column(name = "\"order\"", nullable = false)
	private Short order = 1;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "training_sheet_division_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private TrainingSheetDivision trainingSheetDivision;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "exercise_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private Exercise exercise;

	@CreationTimestamp
	@Column(nullable = true, updatable = false)
	@Setter(AccessLevel.NONE)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(nullable = true)
	@Setter(AccessLevel.NONE)
	private LocalDateTime updatedAt;
}
