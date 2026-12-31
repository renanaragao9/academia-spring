package br.com.academia.backend.service.landing;

import java.util.List;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.CompanyRepository;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.repository.PlanTypeRepository;
import br.com.academia.backend.service.company.CompanyPhotoService;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.stereotype.Service;

@Service
public class PublicCompanyService {

	private record Published(Company company, Configuration configuration, LandingSettings settings) {
	}

	private final CompanyRepository companyRepository;

	private final ConfigurationRepository configurationRepository;

	private final PlanTypeRepository planTypeRepository;

	private final PhotoStorage photoStorage;

	private final LandingSettingsMapper mapper;

	public PublicCompanyService(
			CompanyRepository companyRepository,
			ConfigurationRepository configurationRepository,
			PlanTypeRepository planTypeRepository,
			PhotoStorage photoStorage,
			LandingSettingsMapper mapper
	) {
		this.companyRepository = companyRepository;
		this.configurationRepository = configurationRepository;
		this.planTypeRepository = planTypeRepository;
		this.photoStorage = photoStorage;
		this.mapper = mapper;
	}

	public PublicCompanyResponse show(String slug) {
		Published page = published(slug);
		List<PlanType> plans = page.settings().shows(LandingSettings.PLANS)
				? planTypeRepository.findByCompanyIdOrderByPeriodDaysAscNameAsc(page.company().getId()).stream().filter(PlanType::isActive).toList()
				: List.of();

		return PublicCompanyResponse.from(page.company(), page.configuration(), page.settings(), plans, true);
	}

	public PhotoStorage.Photo photo(String slug) {
		Company company = published(slug).company();

		return photoStorage.download(CompanyPhotoService.FOLDER, company.getId(), company.getLogoPath());
	}

	public PhotoStorage.Photo landingPhoto(String slug, String name) {
		Published page = published(slug);
		if (!page.settings().photoNames().contains(name)) {
			throw new NotFoundException("Photo", null);
		}

		return photoStorage.downloadNamed(LandingService.FOLDER, page.company().getId(), name);
	}

	private Published published(String slug) {
		return companyRepository.findBySlug(slug)
				.filter(company -> company.getStatus() == null || "active".equals(company.getStatus()))
				.flatMap(company -> configurationRepository.findFirstByCompanyIdOrderById(company.getId())
						.map(configuration -> new Published(company, configuration, mapper.read(configuration).withoutHidden())))
				.filter(page -> page.settings().published())
				.orElseThrow(() -> new NotFoundException("Page", null));
	}
}
