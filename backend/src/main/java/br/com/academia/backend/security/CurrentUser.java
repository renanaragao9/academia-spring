package br.com.academia.backend.security;

import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class CurrentUser {

	private CurrentUser() {
	}

	public static Optional<AuthenticatedUser> get() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		return authentication != null && authentication.getPrincipal() instanceof AuthenticatedUser user ? Optional.of(user) : Optional.empty();
	}

	public static Optional<AuthenticatedUser> restricted() {
		return get().filter(user -> !user.superAdmin());
	}

	public static boolean isSuperAdmin() {
		return get().map(AuthenticatedUser::superAdmin).orElse(false);
	}
}
