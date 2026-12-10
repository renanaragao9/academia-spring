package br.com.academia.backend.dto.resources;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.User;

public record AuthResponse(
	String token,
	AuthUser user,
	AuthCompany company
) {

	public record AuthUser(Long id, String name, String email) {

		public static AuthUser from(User user) {
			return new AuthUser(user.getId(), user.getName(), user.getEmail());
		}
	}

	public record AuthCompany(Long id, String name, String slug) {

		public static AuthCompany from(Company company) {
			return company == null ? null : new AuthCompany(company.getId(), company.getName(), company.getSlug());
		}
	}

	public static AuthResponse from(String token, User user) {
		return new AuthResponse(token, AuthUser.from(user), AuthCompany.from(user.getCompany()));
	}
}
