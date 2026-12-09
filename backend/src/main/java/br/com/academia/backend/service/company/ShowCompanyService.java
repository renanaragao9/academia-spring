package br.com.academia.backend.service.company;

import br.com.academia.backend.dto.resources.CompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.CompanyRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowCompanyService {

	private final CompanyRepository companyRepository;

	public ShowCompanyService(CompanyRepository companyRepository) {
		this.companyRepository = companyRepository;
	}

	@Transactional(readOnly = true)
	public CompanyResponse run(Long id) {
		return CompanyResponse.from(find(id));
	}

	public Company find(Long id) {
		return companyRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Company", id));
	}
}
