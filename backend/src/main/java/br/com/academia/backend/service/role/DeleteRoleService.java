package br.com.academia.backend.service.role;

import br.com.academia.backend.security.PermissionGuard;
import br.com.academia.backend.entity.Role;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteRoleService {

	private final ShowRoleService showRoleService;

	public DeleteRoleService(ShowRoleService showRoleService) {
		this.showRoleService = showRoleService;
	}

	@Transactional
	public void run(Long id) {
		Role role = showRoleService.find(id);
		PermissionGuard.ensureCanChange(role);
		role.setDeletedAt(LocalDateTime.now());
	}
}
