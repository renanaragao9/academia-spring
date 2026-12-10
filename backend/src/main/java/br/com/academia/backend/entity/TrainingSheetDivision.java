package br.com.academia.backend.entity;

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
@Filter(name = "tenant", condition = "training_sheet_id in (select t.id from training_sheets t where t.company_id = :companyId or t.company_id is null)")
@Table(
	name = "training_sheet_divisions",
	indexes = {
		@Index(columnList = "training_sheet_id"),
		@Index(columnList = "training_division_id"),
		@Index(columnList = "training_sheet_id, \"order\"")
	}
)
@Getter
@Setter
public class TrainingSheetDivision implements TenantOwned {

	@Override
	public Long tenantCompanyId() {
		return trainingSheet.tenantCompanyId();
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(name = "\"order\"", nullable = false)
	private Short order = 1;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "training_sheet_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private TrainingSheet trainingSheet;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "training_division_id", nullable = false)
	@OnDelete(action = OnDeleteAction.RESTRICT)
	private TrainingDivision trainingDivision;

	@CreationTimestamp
	@Column(nullable = true, updatable = false)
	@Setter(AccessLevel.NONE)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(nullable = true)
	@Setter(AccessLevel.NONE)
	private LocalDateTime updatedAt;
}
