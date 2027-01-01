package br.com.academia.backend.dto.resources;

import br.com.academia.backend.entity.User;

public record AuthResponse(
	String token,
	AuthUser user,
	AuthCompanyResponse company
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

	public static AuthResponse from(String token, User user) {
		return new AuthResponse(token, AuthUser.from(user), AuthCompanyResponse.from(user.getCompany()));
	}
}
