package br.com.academia.backend.repository;

import java.util.Optional;

import br.com.academia.backend.entity.Configuration;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ConfigurationRepository extends JpaRepository<Configuration, Long> {

	Optional<Configuration> findFirstByCompanyIdOrderById(Long companyId);
}
