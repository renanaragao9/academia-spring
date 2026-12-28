package br.com.academia.backend.security;

import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.entity.Role;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collection;
import java.util.Objects;

public final class PermissionGuard {

	private PermissionGuard() {
	}

	public static void ensureCanGrant(Collection<Permission> permissions) {
		CurrentUser.restricted().ifPresent(actor -> {
			if (permissions.stream().anyMatch(permission -> !actor.permissions().contains(permission.getCode()))) {
				throw forbidden();
			}
		});
	}

	public static void ensureCanManage(Role role) {
		if (role == null) {
			return;
		}

		try {
			ensureCanGrant(role.getPermissions());
		} catch (EntityNotFoundException e) {
		}
	}

	public static void ensureCanChange(Role role) {
		CurrentUser.restricted().ifPresent(actor -> {
			if (!Objects.equals(role.tenantCompanyId(), actor.companyId())) {
				throw forbidden();
			}
		});

		ensureCanManage(role);
	}

	private static ResponseStatusException forbidden() {
		return new ResponseStatusException(HttpStatus.FORBIDDEN, "Você não pode administrar permissões que não possui.");
	}
}
