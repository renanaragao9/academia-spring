package br.com.academia.backend.service.auth;

import java.text.Normalizer;
import java.util.HashSet;
import java.util.UUID;

import br.com.academia.backend.dto.requests.RegisterRequest;
import br.com.academia.backend.dto.resources.AuthResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Role;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.CompanyRepository;
import br.com.academia.backend.repository.PermissionRepository;
import br.com.academia.backend.repository.RoleRepository;
import br.com.academia.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RegisterService {

	private final CompanyRepository companyRepository;

	private final UserRepository userRepository;

	private final RoleRepository roleRepository;

	private final PermissionRepository permissionRepository;

	private final PasswordEncoder passwordEncoder;

	private final AuthTokenService authTokenService;

	public RegisterService(
			CompanyRepository companyRepository,
			UserRepository userRepository,
			RoleRepository roleRepository,
			PermissionRepository permissionRepository,
			PasswordEncoder passwordEncoder,
			AuthTokenService authTokenService
		) {
			this.companyRepository = companyRepository;
			this.userRepository = userRepository;
			this.roleRepository = roleRepository;
			this.permissionRepository = permissionRepository;
			this.passwordEncoder = passwordEncoder;
			this.authTokenService = authTokenService;
		}

	@Transactional
	public AuthResponse run(RegisterRequest registerRequest) {
		String email = registerRequest.email().trim().toLowerCase();

		if (userRepository.existsByEmailIgnoreCase(email)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma conta com esse e-mail.");
		}

		Company company = new Company();
		company.setName(registerRequest.companyName().trim());
		company.setSlug(uniqueSlug(registerRequest.companyName()));
		companyRepository.saveAndFlush(company);


		Role adminRole = new Role();
		adminRole.setName("Administrador");
		adminRole.setCompany(company);
		adminRole.setPermissions(new HashSet<>(permissionRepository.findAll()));
		roleRepository.saveAndFlush(adminRole);

		User user = new User();
		user.setName(registerRequest.name().trim());
		user.setEmail(email);
		user.setPassword(passwordEncoder.encode(registerRequest.password()));
		user.setStatus("active");
		user.setCompany(company);
		user.setRole(adminRole);
		userRepository.saveAndFlush(user);

		return AuthResponse.from(authTokenService.issue(user), user);
	}

	private String uniqueSlug(String name) {
		String base = Normalizer.normalize(name, Normalizer.Form.NFD)
				.replaceAll("\\p{M}", "")
				.toLowerCase()
				.replaceAll("[^a-z0-9]+", "-")
				.replaceAll("(^-+|-+$)", "");
		String slug = base.isEmpty() ? "academia" : base;

		while (companyRepository.existsBySlug(slug)) {
			slug = (base.isEmpty() ? "academia" : base) + "-" + UUID.randomUUID().toString().substring(0, 4);
		}

		return slug;
	}
}
