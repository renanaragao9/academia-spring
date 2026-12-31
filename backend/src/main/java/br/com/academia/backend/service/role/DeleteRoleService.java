package br.com.academia.backend.service.role;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.UserRepository;
import br.com.academia.backend.security.PermissionGuard;
import br.com.academia.backend.entity.Role;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteRoleService {

	private final ShowRoleService showRoleService;
	private final UserRepository userRepository;

	public DeleteRoleService(
			ShowRoleService showRoleService,
			UserRepository userRepository
	) {
		this.showRoleService = showRoleService;
		this.userRepository = userRepository;
	}

	@Transactional
	public void run(Long id) {
		Role role = showRoleService.find(id);
		PermissionGuard.ensureCanChange(role);
		if (userRepository.existsByRoleId(role.getId())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Perfil em uso por usuários. Troque o perfil deles antes de apagar.");
		}
		role.setDeletedAt(LocalDateTime.now());
	}
}
