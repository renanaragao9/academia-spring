package br.com.academia.backend.service.role;

import br.com.academia.backend.security.CurrentUser;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.UserRepository;
import br.com.academia.backend.security.PermissionGuard;
import br.com.academia.backend.entity.Permission;
import java.util.Set;
import br.com.academia.backend.dto.requests.RoleRequest;
import br.com.academia.backend.dto.resources.RoleResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Role;
import br.com.academia.backend.repository.RoleRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.permission.ShowPermissionService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateRoleService {

	private final RoleRepository roleRepository;
	private final ShowRoleService showRoleService;
	private final ShowCompanyService showCompanyService;
	private final ShowPermissionService showPermissionService;
	private final UserRepository userRepository;

	public UpdateRoleService(
			RoleRepository roleRepository,
			ShowRoleService showRoleService,
			ShowCompanyService showCompanyService,
			ShowPermissionService showPermissionService,
			UserRepository userRepository
	) {
		this.roleRepository = roleRepository;
		this.showRoleService = showRoleService;
		this.showCompanyService = showCompanyService;
		this.showPermissionService = showPermissionService;
		this.userRepository = userRepository;
	}

	@Transactional
	public RoleResponse run(Long id, RoleRequest roleRequest) {
		Role role = showRoleService.find(id);
		PermissionGuard.ensureCanChange(role);
		Company company = roleRequest.companyId() == null ? null : showCompanyService.find(roleRequest.companyId());

		fill(role, roleRequest, company);

		if (roleRequest.permissionIds() != null) {
			Set<Permission> permissions = showPermissionService.findAll(roleRequest.permissionIds());
			PermissionGuard.ensureCanGrant(permissions);
			boolean ownRole = CurrentUser.restricted().isPresent() && userRepository.existsByIdAndRoleId(CurrentUser.restricted().get().id(), id);
			if (ownRole && !permissions.stream().map(Permission::getCode).collect(Collectors.toSet()).containsAll(List.of("roles.view", "roles.update"))) {
				throw new ResponseStatusException(HttpStatus.CONFLICT, "Você não pode retirar do próprio perfil o acesso aos perfis.");
			}
			role.setPermissions(permissions);
		}

		return RoleResponse.from(roleRepository.saveAndFlush(role));
	}

	static void fill(Role role, RoleRequest roleRequest, Company company) {
		role.setName(roleRequest.name());
		role.setDescription(roleRequest.description());
		if (company != null) {
			role.setCompany(company);
		}
	}
}
