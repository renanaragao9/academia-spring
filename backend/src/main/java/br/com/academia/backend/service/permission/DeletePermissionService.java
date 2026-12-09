package br.com.academia.backend.service.permission;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeletePermissionService {

	private final ShowPermissionService showPermissionService;

	public DeletePermissionService(ShowPermissionService showPermissionService) {
		this.showPermissionService = showPermissionService;
	}

	@Transactional
	public void run(Long id) {
		showPermissionService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
