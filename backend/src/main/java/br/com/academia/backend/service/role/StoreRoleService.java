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
public class StoreRoleService {

	private final RoleRepository roleRepository;

	private final ShowCompanyService showCompanyService;

	public StoreRoleService(
			RoleRepository roleRepository,
			ShowCompanyService showCompanyService
		) {
			this.roleRepository = roleRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public RoleResponse run(RoleRequest roleRequest) {
		Company company = roleRequest.companyId() == null ? null : showCompanyService.find(roleRequest.companyId());

		Role role = new Role();
		UpdateRoleService.fill(role, roleRequest, company);

		return RoleResponse.from(roleRepository.saveAndFlush(role));
	}
}
