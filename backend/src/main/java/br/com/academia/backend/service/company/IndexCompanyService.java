package br.com.academia.backend.service.company;

import java.util.List;

import br.com.academia.backend.dto.resources.CompanyResponse;
import br.com.academia.backend.repository.CompanyRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexCompanyService {

	private final CompanyRepository companyRepository;

	public IndexCompanyService(CompanyRepository companyRepository) {
		this.companyRepository = companyRepository;
	}

	@Transactional(readOnly = true)
	public List<CompanyResponse> run() {
		return companyRepository.findAll().stream().map(CompanyResponse::from).toList();
	}
}
