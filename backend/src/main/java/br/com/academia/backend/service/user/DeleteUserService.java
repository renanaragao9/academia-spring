package br.com.academia.backend.service.user;

import br.com.academia.backend.security.PermissionGuard;
import br.com.academia.backend.entity.User;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteUserService {

	private final ShowUserService showUserService;

	public DeleteUserService(ShowUserService showUserService) {
		this.showUserService = showUserService;
	}

	@Transactional
	public void run(Long id) {
		User user = showUserService.find(id);
		PermissionGuard.ensureCanManage(user.getRole());
		user.setDeletedAt(LocalDateTime.now());
	}
}
