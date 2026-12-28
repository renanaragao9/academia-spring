package br.com.academia.backend.security;

import br.com.academia.backend.entity.Permission;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PermissionGuardTest {

	@AfterEach
	void clear() {
		SecurityContextHolder.clearContext();
	}

	@Test
	void restrictedUserOnlyGrantsOwnPermissions() {
		login(false, Set.of("users.update"));

		assertDoesNotThrow(() -> PermissionGuard.ensureCanGrant(List.of(permission("users.update"))));
		assertThrows(ResponseStatusException.class, () -> PermissionGuard.ensureCanGrant(List.of(permission("roles.update"))));
	}

	@Test
	void superAdminGrantsAnything() {
		login(true, Set.of());

		assertDoesNotThrow(() -> PermissionGuard.ensureCanGrant(List.of(permission("roles.update"))));
	}

	private static void login(boolean superAdmin, Set<String> permissions) {
		AuthenticatedUser user = new AuthenticatedUser(1L, "n", "e@e.com", 1L, superAdmin, permissions);
		SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, null, user.authorities()));
	}

	private static Permission permission(String code) {
		Permission permission = new Permission();
		permission.setCode(code);
		return permission;
	}
}
