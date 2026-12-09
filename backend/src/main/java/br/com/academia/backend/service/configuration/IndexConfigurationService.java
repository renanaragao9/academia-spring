package br.com.academia.backend.service.configuration;

import java.util.List;

import br.com.academia.backend.dto.resources.ConfigurationResponse;
import br.com.academia.backend.repository.ConfigurationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexConfigurationService {

	private final ConfigurationRepository configurationRepository;

	public IndexConfigurationService(ConfigurationRepository configurationRepository) {
		this.configurationRepository = configurationRepository;
	}

	@Transactional(readOnly = true)
	public List<ConfigurationResponse> run() {
		return configurationRepository.findAll().stream().map(ConfigurationResponse::from).toList();
	}
}
