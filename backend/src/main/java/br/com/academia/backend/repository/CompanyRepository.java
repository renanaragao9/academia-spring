package br.com.academia.backend.repository;

import java.util.Optional;

import br.com.academia.backend.entity.Company;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {

	boolean existsBySlug(String slug);

	Optional<Company> findBySlug(String slug);
}
