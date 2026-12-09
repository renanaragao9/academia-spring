package br.com.academia.backend.service.user;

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
		showUserService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
