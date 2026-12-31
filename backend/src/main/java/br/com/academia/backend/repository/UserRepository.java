package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

	List<User> findByEmailIgnoreCase(String email);

	boolean existsByEmailIgnoreCase(String email);

	boolean existsByRoleId(Long roleId);

	boolean existsByIdAndRoleId(Long id, Long roleId);
}
