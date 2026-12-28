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

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StoreUserService {

	private final UserRepository userRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowRoleService showRoleService;

	private final PasswordEncoder passwordEncoder;

	public StoreUserService(
			UserRepository userRepository,
			ShowCompanyService showCompanyService,
			ShowRoleService showRoleService,
			PasswordEncoder passwordEncoder
		) {
			this.userRepository = userRepository;
			this.showCompanyService = showCompanyService;
			this.showRoleService = showRoleService;
			this.passwordEncoder = passwordEncoder;
		}

	@Transactional
	public UserResponse run(UserRequest userRequest) {
		if (userRequest.password() == null || userRequest.password().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha é obrigatória.");
		}

		Company company = userRequest.companyId() == null ? null : showCompanyService.find(userRequest.companyId());
		Role role = userRequest.roleId() == null ? null : showRoleService.find(userRequest.roleId());
		PermissionGuard.ensureCanManage(role);

		User user = new User();
		UpdateUserService.fill(user, userRequest, company, role);
		user.setPassword(passwordEncoder.encode(userRequest.password()));

		return UserResponse.from(userRepository.saveAndFlush(user));
	}
}
