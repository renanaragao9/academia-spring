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
		CompanyRequest request
	) {
		Company company = showCompanyService.find(id);
		fill(company, request);
		return CompanyResponse.from(companyRepository.saveAndFlush(company));
	}

	static void fill(
		Company c,
		CompanyRequest r
	) {
		c.setName(r.name());
		c.setSlug(r.slug());
		c.setDomain((r.domain() == null || r.domain().isBlank()) ? null : r.domain());
		c.setLogoPath(r.logoPath());
		c.setLandingView(r.landingView());
		c.setEmail(r.email());
		c.setPhone(r.phone());
		c.setDocument(r.document());
		if (r.status() != null) {
			c.setStatus(r.status());
		}
	}
}
