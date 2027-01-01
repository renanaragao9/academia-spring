package br.com.academia.backend.service.landing;

import java.util.List;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.dto.requests.LandingSettingsRequest;
import br.com.academia.backend.dto.resources.AuthCompanyResponse;
import br.com.academia.backend.dto.resources.LandingPhotoResponse;
import br.com.academia.backend.dto.resources.LandingResponse;
import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.repository.PlanTypeRepository;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LandingService {

	public static final String FOLDER = "landing";

	private final ConfigurationRepository configurationRepository;

	private final PlanTypeRepository planTypeRepository;

	private final PhotoStorage photoStorage;

	private final LandingSettingsMapper mapper;

	public LandingService(
			ConfigurationRepository configurationRepository,
			PlanTypeRepository planTypeRepository,
			PhotoStorage photoStorage,
			LandingSettingsMapper mapper
	) {
		this.configurationRepository = configurationRepository;
		this.planTypeRepository = planTypeRepository;
		this.photoStorage = photoStorage;
		this.mapper = mapper;
	}

	public LandingResponse show() {
		return response(current());
	}

	public LandingResponse update(LandingSettingsRequest request) {
		LandingSettings settings = request.toSettings();
		Configuration configuration = current();
		List<String> previous = mapper.read(configuration).photoNames();
		configuration.setLandingConfig(mapper.write(settings));
		LandingResponse response = response(configurationRepository.saveAndFlush(configuration));

		previous.stream()
				.filter(name -> !settings.photoNames().contains(name))
				.forEach(name -> photoStorage.removeNamed(FOLDER, configuration.getCompany().getId(), name));

		return response;
	}

	public LandingPhotoResponse uploadPhoto(MultipartFile file) {
		String path = photoStorage.upload(FOLDER, current().getCompany().getId(), file);

		return new LandingPhotoResponse(path.substring(path.lastIndexOf('/') + 1));
	}

	public PhotoStorage.Photo photo(String name) {
		return photoStorage.downloadNamed(FOLDER, current().getCompany().getId(), name);
	}

	private Configuration current() {
		return CurrentUser.get().map(AuthenticatedUser::companyId)
				.flatMap(configurationRepository::findFirstByCompanyIdOrderById)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Salve as configurações da academia antes de criar a página."));
	}

	private LandingResponse response(Configuration configuration) {
		Company company = configuration.getCompany();
		List<PlanType> plans = planTypeRepository.findByCompanyIdOrderByPeriodDaysAscNameAsc(company.getId()).stream().filter(PlanType::isActive).toList();

		return new LandingResponse(
				PublicCompanyResponse.from(company, configuration, mapper.read(configuration), plans, false),
				AuthCompanyResponse.from(company).imagePath());
	}
}
