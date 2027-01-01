package br.com.academia.backend.dto.resources;

import br.com.academia.backend.entity.Company;

public record AuthCompanyResponse(Long id, String name, String slug, String imagePath) {

	public static AuthCompanyResponse from(Company company) {
		return company == null ? null : new AuthCompanyResponse(company.getId(), company.getName(), company.getSlug(), photoUrl(company));
	}

	private static String photoUrl(Company company) {
		String path = company.getLogoPath();

		if (path == null || path.startsWith("/") || path.startsWith("http")) {
			return path;
		}

		return "/bff/auth/company/photo?v=" + Integer.toHexString(path.hashCode());
	}
}
