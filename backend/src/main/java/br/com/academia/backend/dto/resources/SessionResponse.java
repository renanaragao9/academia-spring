package br.com.academia.backend.dto.resources;

import br.com.academia.backend.dto.resources.AuthResponse.AuthCompany;
import br.com.academia.backend.dto.resources.AuthResponse.AuthUser;
import br.com.academia.backend.entity.User;

public record SessionResponse(
	AuthUser user,
	AuthCompany company
) {

	public static SessionResponse from(User user) {
		return new SessionResponse(AuthUser.from(user), AuthCompany.from(user.getCompany()));
	}
}
