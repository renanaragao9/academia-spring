package br.com.academia.backend.dto.resources;

import java.util.List;

import br.com.academia.backend.dto.resources.AuthResponse.AuthCompany;
import br.com.academia.backend.dto.resources.AuthResponse.AuthUser;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.Resources;

public record SessionResponse(
	AuthUser user,
	AuthCompany company,
	String primaryColor,
	String city,
	String state,
	boolean superAdmin,
	List<String> permissions
) {

	public static SessionResponse from(User user, Configuration configuration) {
		AuthenticatedUser authenticated = AuthenticatedUser.from(user);
		List<String> permissions = authenticated.superAdmin()
				? Resources.ALL.stream().flatMap(resource -> Resources.ACTIONS.stream().map(action -> Resources.code(resource, action))).toList()
				: authenticated.permissions().stream().sorted().toList();

		return new SessionResponse(AuthUser.from(user), AuthCompany.from(user.getCompany()),
				configuration == null ? null : configuration.getPrimaryColor(),
				configuration == null ? null : configuration.getCity(),
				configuration == null ? null : configuration.getState(),
				authenticated.superAdmin(), permissions);
	}
}
