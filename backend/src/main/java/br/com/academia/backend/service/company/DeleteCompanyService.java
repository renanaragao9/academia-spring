package br.com.academia.backend.service.company;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteCompanyService {

	private final ShowCompanyService showCompanyService;

	public DeleteCompanyService(ShowCompanyService showCompanyService) {
		this.showCompanyService = showCompanyService;
	}

	@Transactional
	public void run(Long id) {
		showCompanyService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
