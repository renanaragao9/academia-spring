package br.com.academia.backend.service.user;

import br.com.academia.backend.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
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
		if (CurrentUser.get().map(actor -> actor.id().equals(user.getId())).orElse(false)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Você não pode apagar o próprio usuário.");
		}
		user.setDeletedAt(LocalDateTime.now());
	}
}
