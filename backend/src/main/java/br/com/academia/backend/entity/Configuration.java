package br.com.academia.backend.entity;

import java.time.LocalDateTime;
import java.util.Map;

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
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

@Entity
@EntityListeners(TenantEntityListener.class)
@Filter(name = "tenant")
@Table(name = "configurations", indexes = @Index(columnList = "company_id"))
@SQLRestriction("deleted_at is null")
@Getter
@Setter
public class Configuration implements TenantRoot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Setter(AccessLevel.NONE)
	private Long id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = true)
	private String cnpj;

	@Column(nullable = true)
	private String email;

	@Column(nullable = true)
	private String phone;

	@Column(nullable = true)
	private String whatsapp;

	@Column(nullable = true)
	private String emergencyPhone;

	@Column(nullable = true)
	private String zipCode;

	@Column(nullable = true)
	private String address;

	@Column(nullable = true)
	private String number;

	@Column(nullable = true)
	private String complement;

	@Column(nullable = true)
	private String neighborhood;

	@Column(nullable = true)
	private String city;

	@Column(nullable = true)
	private String state;

	@Column(nullable = true)
	private String website;

	@Column(nullable = true)
	private String instagram;

	@Column(nullable = true)
	private String facebook;

	@Column(nullable = true)
	private String youtube;

	@Column(nullable = true)
	private String logo;

	@Column(nullable = true)
	private String favicon;

	@Column(nullable = true)
	private String primaryColor;

	@Column(nullable = true, columnDefinition = "text")
	private String description;

	@Column(nullable = true, columnDefinition = "text")
	private String notes;

	@Column(nullable = true, columnDefinition = "text")
	private String openingHours;

	@JdbcTypeCode(SqlTypes.JSON)
	@Column(nullable = true)
	private Map<String, Object> landingConfig;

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
