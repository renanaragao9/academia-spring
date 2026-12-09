package br.com.academia.backend.repository;

import br.com.academia.backend.entity.Role;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
}
