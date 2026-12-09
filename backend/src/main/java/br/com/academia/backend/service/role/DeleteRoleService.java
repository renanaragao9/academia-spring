package br.com.academia.backend.service.role;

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
		showRoleService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
