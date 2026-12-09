package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.Company;

public record CompanyResponse(
	Long id,
	String name,
	String slug,
	String domain,
	String logoPath,
	String landingView,
	String email,
	String phone,
	String document,
	String status,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static CompanyResponse from(Company company) {
		return new CompanyResponse(
			company.getId(),
			company.getName(),
			company.getSlug(),
			company.getDomain(),
			company.getLogoPath(),
			company.getLandingView(),
			company.getEmail(),
			company.getPhone(),
			company.getDocument(),
			company.getStatus(),
			company.getCreatedAt(),
			company.getUpdatedAt()
		);
	}
}
