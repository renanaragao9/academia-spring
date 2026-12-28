package br.com.academia.backend.service.role;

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
public class StoreRoleService {

	private final RoleRepository roleRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowPermissionService showPermissionService;

	public StoreRoleService(
			RoleRepository roleRepository,
			ShowCompanyService showCompanyService,
			ShowPermissionService showPermissionService
		) {
			this.roleRepository = roleRepository;
			this.showCompanyService = showCompanyService;
			this.showPermissionService = showPermissionService;
		}

	@Transactional
	public RoleResponse run(RoleRequest roleRequest) {
		Company company = roleRequest.companyId() == null ? null : showCompanyService.find(roleRequest.companyId());

		Role role = new Role();
		UpdateRoleService.fill(role, roleRequest, company);

		if (roleRequest.permissionIds() != null) {
			Set<Permission> permissions = showPermissionService.findAll(roleRequest.permissionIds());
			PermissionGuard.ensureCanGrant(permissions);
			role.setPermissions(permissions);
		}

		return RoleResponse.from(roleRepository.saveAndFlush(role));
	}
}
