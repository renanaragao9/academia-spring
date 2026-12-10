package br.com.academia.backend.security;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.entity.User;
import jakarta.persistence.EntityNotFoundException;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

public record AuthenticatedUser(
	Long id,
	String name,
	String email,
	Long companyId,
	boolean superAdmin,
	Set<String> permissions
) {

	public static final String SUPER_ADMIN = "ROLE_SUPER_ADMIN";

	public static AuthenticatedUser from(User user) {
		return new AuthenticatedUser(
				user.getId(),
				user.getName(),
				user.getEmail(),
				user.getCompany() == null ? null : user.getCompany().getId(),
				user.isSuperAdmin(),
				permissionCodes(user));
	}

	public List<GrantedAuthority> authorities() {
		List<GrantedAuthority> authorities = new java.util.ArrayList<>(permissions.stream().map(SimpleGrantedAuthority::new).map(GrantedAuthority.class::cast).toList());
		if (superAdmin) {
			authorities.add(new SimpleGrantedAuthority(SUPER_ADMIN));
		}

		return authorities;
	}

	private static Set<String> permissionCodes(User user) {
		Set<String> codes = new HashSet<>();

		try {
			if (user.getRole() != null) {
				for (Permission permission : user.getRole().getPermissions()) {
					codes.add(permission.getCode());
				}
			}
		} catch (EntityNotFoundException e) {

		}

		return codes;
	}
}
