package br.com.academia.backend.service.company;

import br.com.academia.backend.dto.requests.CompanyRequest;
import br.com.academia.backend.dto.resources.CompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.repository.CompanyRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateCompanyService {

	private final CompanyRepository companyRepository;

	private final ShowCompanyService showCompanyService;

	public UpdateCompanyService(
			CompanyRepository companyRepository,
			ShowCompanyService showCompanyService
		) {
			this.companyRepository = companyRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public CompanyResponse run(
		Long id,
		CompanyRequest companyRequest
	) {
		Company company = showCompanyService.find(id);
		fill(company, companyRequest);
		return CompanyResponse.from(companyRepository.saveAndFlush(company));
	}

	static void fill(
		Company company,
		CompanyRequest companyRequest
	) {
		company.setName(companyRequest.name());
		company.setSlug(companyRequest.slug());
		company.setDomain((companyRequest.domain() == null || companyRequest.domain().isBlank()) ? null : companyRequest.domain());
		company.setLogoPath(companyRequest.logoPath());
		company.setLandingView(companyRequest.landingView());
		company.setEmail(companyRequest.email());
		company.setPhone(companyRequest.phone());
		company.setDocument(companyRequest.document());
		if (companyRequest.status() != null) {
			company.setStatus(companyRequest.status());
		}
	}
}
