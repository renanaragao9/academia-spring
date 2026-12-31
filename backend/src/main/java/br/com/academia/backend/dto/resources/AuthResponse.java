package br.com.academia.backend.dto.resources;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.User;

public record AuthResponse(
	String token,
	AuthUser user,
	AuthCompany company
) {

	public record AuthUser(Long id, String name, String email, String imagePath) {

		public static AuthUser from(User user) {
			return new AuthUser(user.getId(), user.getName(), user.getEmail(), photoUrl(user));
		}

		static String photoUrl(User user) {
			String path = user.getImagePath();

			if (path == null || path.startsWith("/") || path.startsWith("http")) {
				return path;
			}

			return "/bff/auth/profile/photo?v=" + Integer.toHexString(path.hashCode());
		}
	}

	public record AuthCompany(Long id, String name, String slug, String imagePath) {

		public static AuthCompany from(Company company) {
			return company == null ? null : new AuthCompany(company.getId(), company.getName(), company.getSlug(), photoUrl(company));
		}

		private static String photoUrl(Company company) {
			String path = company.getLogoPath();

			if (path == null || path.startsWith("/") || path.startsWith("http")) {
				return path;
			}

			return "/bff/auth/company/photo?v=" + Integer.toHexString(path.hashCode());
		}
	}

	public static AuthResponse from(String token, User user) {
		return new AuthResponse(token, AuthUser.from(user), AuthCompany.from(user.getCompany()));
	}
}
