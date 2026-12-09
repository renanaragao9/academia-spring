package br.com.academia.backend.service.configuration;

import br.com.academia.backend.dto.resources.ConfigurationResponse;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ConfigurationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowConfigurationService {

	private final ConfigurationRepository configurationRepository;

	public ShowConfigurationService(ConfigurationRepository configurationRepository) {
		this.configurationRepository = configurationRepository;
	}

	@Transactional(readOnly = true)
	public ConfigurationResponse run(Long id) {
		return ConfigurationResponse.from(find(id));
	}

	public Configuration find(Long id) {
		return configurationRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Configuration", id));
	}
}
