package br.com.academia.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "companies")
@SQLRestriction("deleted_at is null")
public class Company {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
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
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(nullable = true)
	private LocalDateTime updatedAt;

	@Column(nullable = true)
	private LocalDateTime deletedAt;

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getSlug() {
		return slug;
	}

	public String getDomain() {
		return domain;
	}

	public String getLogoPath() {
		return logoPath;
	}

	public String getLandingView() {
		return landingView;
	}

	public String getEmail() {
		return email;
	}

	public String getPhone() {
		return phone;
	}

	public String getDocument() {
		return document;
	}

	public String getStatus() {
		return status;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}

	public LocalDateTime getDeletedAt() {
		return deletedAt;
	}

	public void setName(String name) {
		this.name = name;
	}

	public void setSlug(String slug) {
		this.slug = slug;
	}

	public void setDomain(String domain) {
		this.domain = domain;
	}

	public void setLogoPath(String logoPath) {
		this.logoPath = logoPath;
	}

	public void setLandingView(String landingView) {
		this.landingView = landingView;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public void setPhone(String phone) {
		this.phone = phone;
	}

	public void setDocument(String document) {
		this.document = document;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public void setDeletedAt(LocalDateTime deletedAt) {
		this.deletedAt = deletedAt;
	}
}
