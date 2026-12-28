package br.com.academia.backend.service.user;

import br.com.academia.backend.security.PermissionGuard;
import br.com.academia.backend.dto.requests.UserRequest;
import br.com.academia.backend.dto.resources.UserResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Role;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.UserRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.role.ShowRoleService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateUserService {

	private final UserRepository userRepository;

	private final ShowUserService showUserService;

	private final ShowCompanyService showCompanyService;

	private final ShowRoleService showRoleService;

	private final PasswordEncoder passwordEncoder;

	public UpdateUserService(
			UserRepository userRepository,
			ShowUserService showUserService,
			ShowCompanyService showCompanyService,
			ShowRoleService showRoleService,
			PasswordEncoder passwordEncoder
		) {
			this.userRepository = userRepository;
			this.showUserService = showUserService;
			this.showCompanyService = showCompanyService;
			this.showRoleService = showRoleService;
			this.passwordEncoder = passwordEncoder;
		}

	@Transactional
	public UserResponse run(Long id, UserRequest userRequest) {
		User user = showUserService.find(id);
		PermissionGuard.ensureCanManage(user.getRole());
		Company company = userRequest.companyId() == null ? null : showCompanyService.find(userRequest.companyId());
		Role role = userRequest.roleId() == null ? null : showRoleService.find(userRequest.roleId());
		PermissionGuard.ensureCanManage(role);

		fill(user, userRequest, company, role);

		if (userRequest.password() != null && !userRequest.password().isBlank()) {
			user.setPassword(passwordEncoder.encode(userRequest.password()));
		}

		return UserResponse.from(userRepository.saveAndFlush(user));
	}

	static void fill(User user, UserRequest userRequest, Company company, Role role) {
		user.setName(userRequest.name());
		user.setEmail(userRequest.email());
		user.setPhone(userRequest.phone());
		user.setStatus(userRequest.status());
		user.setImagePath(userRequest.imagePath());
		if (br.com.academia.backend.security.CurrentUser.isSuperAdmin()) {
			user.setSuperAdmin(Boolean.TRUE.equals(userRequest.isSuperAdmin()));
		}

		user.setRole(role);

		if (company != null) {
			user.setCompany(company);
		}
	}
}
