package br.com.academia.backend.service.role;

import br.com.academia.backend.dto.requests.RoleRequest;
import br.com.academia.backend.dto.resources.RoleResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Role;
import br.com.academia.backend.repository.RoleRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateRoleService {

	private final RoleRepository roleRepository;

	private final ShowRoleService showRoleService;

	private final ShowCompanyService showCompanyService;

	public UpdateRoleService(
			RoleRepository roleRepository,
			ShowRoleService showRoleService,
			ShowCompanyService showCompanyService
		) {
			this.roleRepository = roleRepository;
			this.showRoleService = showRoleService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public RoleResponse run(Long id, RoleRequest roleRequest) {
		Role role = showRoleService.find(id);
		Company company = roleRequest.companyId() == null ? null : showCompanyService.find(roleRequest.companyId());

		fill(role, roleRequest, company);

		return RoleResponse.from(roleRepository.saveAndFlush(role));
	}

	static void fill(Role role, RoleRequest roleRequest, Company company) {
		role.setName(roleRequest.name());
		role.setDescription(roleRequest.description());
		role.setCompany(company);
	}
}
