package br.com.academia.backend.service.configuration;

import br.com.academia.backend.dto.requests.ConfigurationRequest;
import br.com.academia.backend.dto.resources.ConfigurationResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StoreConfigurationService {

	private final ConfigurationRepository configurationRepository;

	private final ShowCompanyService showCompanyService;

	public StoreConfigurationService(
			ConfigurationRepository configurationRepository,
			ShowCompanyService showCompanyService
		) {
			this.configurationRepository = configurationRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public ConfigurationResponse run(ConfigurationRequest configurationRequest) {
		Company company = configurationRequest.companyId() == null ? null : showCompanyService.find(configurationRequest.companyId());

		Long companyId = CurrentUser.restricted().map(AuthenticatedUser::companyId).orElse(configurationRequest.companyId());
		if (companyId != null && configurationRepository.findFirstByCompanyIdOrderById(companyId).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "A academia já tem configurações. Atualize a página para editar.");
		}

		Configuration configuration = new Configuration();
		UpdateConfigurationService.fill(configuration, configurationRequest, company);

		return ConfigurationResponse.from(configurationRepository.saveAndFlush(configuration));
	}
}
