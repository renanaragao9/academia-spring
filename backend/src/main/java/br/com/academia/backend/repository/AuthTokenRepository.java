package br.com.academia.backend.repository;

import java.util.Optional;

import br.com.academia.backend.entity.AuthToken;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuthTokenRepository extends JpaRepository<AuthToken, Long> {

	@Query("select t from AuthToken t join fetch t.user u where t.tokenHash = :tokenHash and u.deletedAt is null")
	Optional<AuthToken> findByTokenHash(@Param("tokenHash") String tokenHash);

	void deleteByTokenHash(String tokenHash);

	void deleteByUserIdAndTokenHashNot(Long userId, String tokenHash);
}
