package br.com.academia.backend.repository;

import br.com.academia.backend.entity.Permission;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PermissionRepository extends JpaRepository<Permission, Long> {

	boolean existsByCode(String code);
}
