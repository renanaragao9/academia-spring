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

	public static CompanyResponse from(Company c) {
		return new CompanyResponse(
			c.getId(),
			c.getName(),
			c.getSlug(),
			c.getDomain(),
			c.getLogoPath(),
			c.getLandingView(),
			c.getEmail(),
			c.getPhone(),
			c.getDocument(),
			c.getStatus(),
			c.getCreatedAt(),
			c.getUpdatedAt()
		);
	}
}
