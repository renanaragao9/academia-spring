package br.com.academia.backend.repository;

import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.Tablet;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TabletRepository extends JpaRepository<Tablet, Long> {

	Optional<Tablet> findByTokenHash(String tokenHash);

	List<Tablet> findByCompanyIdOrderByNameAscIdAsc(Long companyId);
}
