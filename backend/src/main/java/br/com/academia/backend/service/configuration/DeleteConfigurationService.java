package br.com.academia.backend.service.configuration;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteConfigurationService {

	private final ShowConfigurationService showConfigurationService;

	public DeleteConfigurationService(ShowConfigurationService showConfigurationService) {
		this.showConfigurationService = showConfigurationService;
	}

	@Transactional
	public void run(Long id) {
		showConfigurationService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
