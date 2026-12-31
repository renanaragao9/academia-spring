package br.com.academia.backend.service.auth;

import br.com.academia.backend.dto.resources.SessionResponse;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.ConfigurationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MeService {

	private final AuthTokenService authTokenService;

	private final ConfigurationRepository configurationRepository;

	public MeService(AuthTokenService authTokenService, ConfigurationRepository configurationRepository) {
		this.authTokenService = authTokenService;
		this.configurationRepository = configurationRepository;
	}

	@Transactional
	public SessionResponse run(String authorization) {
		User user = authTokenService.authenticate(authorization);
		String primaryColor = user.getCompany() == null
				? null
				: configurationRepository.findFirstByCompanyIdOrderById(user.getCompany().getId()).map(Configuration::getPrimaryColor).orElse(null);

		return SessionResponse.from(user, primaryColor);
	}
}
