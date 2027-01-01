package br.com.academia.backend.service.company;

import br.com.academia.backend.dto.resources.AuthCompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.repository.CompanyRepository;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CompanyPhotoService {

	public static final String FOLDER = "companies";

	private final ShowCompanyService showCompanyService;

	private final CompanyRepository companyRepository;

	private final PhotoStorage photoStorage;

	public CompanyPhotoService(ShowCompanyService showCompanyService, CompanyRepository companyRepository, PhotoStorage photoStorage) {
		this.showCompanyService = showCompanyService;
		this.companyRepository = companyRepository;
		this.photoStorage = photoStorage;
	}

	public AuthCompanyResponse upload(MultipartFile file) {
		Company company = current();

		return replace(company, photoStorage.upload(FOLDER, company.getId(), file));
	}

	public AuthCompanyResponse delete() {
		return replace(current(), null);
	}

	public PhotoStorage.Photo download() {
		Company company = current();

		return photoStorage.download(FOLDER, company.getId(), company.getLogoPath());
	}

	private AuthCompanyResponse replace(Company company, String path) {
		String previous = company.getLogoPath();
		company.setLogoPath(path);
		AuthCompanyResponse response = AuthCompanyResponse.from(companyRepository.saveAndFlush(company));
		photoStorage.remove(FOLDER, company.getId(), previous);

		return response;
	}

	private Company current() {
		Long id = CurrentUser.get().map(AuthenticatedUser::companyId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Seu usuário não está ligado a uma academia."));

		return showCompanyService.find(id);
	}
}
