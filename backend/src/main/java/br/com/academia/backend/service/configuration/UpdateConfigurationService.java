package br.com.academia.backend.service.configuration;

import br.com.academia.backend.dto.requests.ConfigurationRequest;
import br.com.academia.backend.dto.resources.ConfigurationResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateConfigurationService {

	private final ConfigurationRepository configurationRepository;

	private final ShowConfigurationService showConfigurationService;

	private final ShowCompanyService showCompanyService;

	public UpdateConfigurationService(
			ConfigurationRepository configurationRepository,
			ShowConfigurationService showConfigurationService,
			ShowCompanyService showCompanyService
		) {
			this.configurationRepository = configurationRepository;
			this.showConfigurationService = showConfigurationService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public ConfigurationResponse run(
		Long id,
		ConfigurationRequest configurationRequest
	) {
		Configuration configuration = showConfigurationService.find(id);
		Company company = configurationRequest.companyId() == null ? null : showCompanyService.find(configurationRequest.companyId());

		fill(configuration, configurationRequest, company);

		return ConfigurationResponse.from(configurationRepository.saveAndFlush(configuration));
	}

	static void fill(
		Configuration configuration,
		ConfigurationRequest configurationRequest,
		Company company
	) {
		configuration.setName(configurationRequest.name());
		configuration.setCnpj(configurationRequest.cnpj());
		configuration.setEmail(configurationRequest.email());
		configuration.setPhone(configurationRequest.phone());
		configuration.setWhatsapp(configurationRequest.whatsapp());
		configuration.setEmergencyPhone(configurationRequest.emergencyPhone());
		configuration.setZipCode(configurationRequest.zipCode());
		configuration.setAddress(configurationRequest.address());
		configuration.setNumber(configurationRequest.number());
		configuration.setComplement(configurationRequest.complement());
		configuration.setNeighborhood(configurationRequest.neighborhood());
		configuration.setCity(configurationRequest.city());
		configuration.setState(configurationRequest.state());
		configuration.setWebsite(configurationRequest.website());
		configuration.setInstagram(configurationRequest.instagram());
		configuration.setFacebook(configurationRequest.facebook());
		configuration.setYoutube(configurationRequest.youtube());
		configuration.setLogo(configurationRequest.logo());
		configuration.setFavicon(configurationRequest.favicon());
		configuration.setPrimaryColor(configurationRequest.primaryColor());
		configuration.setDescription(configurationRequest.description());
		configuration.setNotes(configurationRequest.notes());
		configuration.setOpeningHours(configurationRequest.openingHours());
		configuration.setLandingConfig(configurationRequest.landingConfig());
		if (company != null) {
			configuration.setCompany(company);
		}
	}
}
