package br.com.academia.backend.service.company;

import br.com.academia.backend.dto.requests.CompanyRequest;
import br.com.academia.backend.dto.resources.CompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.repository.CompanyRepository;

import org.springframework.stereotype.Service;

@Service
public class StoreCompanyService {

	private final CompanyRepository companyRepository;

	public StoreCompanyService(CompanyRepository companyRepository) {
		this.companyRepository = companyRepository;
	}

	public CompanyResponse run(CompanyRequest companyRequest) {
		Company company = new Company();
		UpdateCompanyService.fill(company, companyRequest);
		return CompanyResponse.from(companyRepository.saveAndFlush(company));
	}
}
