package br.com.academia.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.ParamDef;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

@FilterDef(name = "tenant", parameters = @ParamDef(name = "companyId", type = Long.class), defaultCondition = "(company_id = :companyId or company_id is null)")
@Entity
@Table(name = "companies")
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class Company {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false)
	private String name;

	@Column(unique = true, nullable = false)
	private String slug;

	@Column(unique = true, nullable = true)
	private String domain;

	@Column(nullable = true)
	private String logoPath;

	@Column(nullable = true)
	private String landingView;

	@Column(nullable = true)
	private String email;

	@Column(nullable = true)
	private String phone;

	@Column(nullable = true)
	private String document;

	@Column(nullable = true)
	private String status = "active";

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
