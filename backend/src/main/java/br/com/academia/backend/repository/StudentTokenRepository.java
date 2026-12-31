package br.com.academia.backend.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import br.com.academia.backend.entity.StudentToken;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface StudentTokenRepository extends JpaRepository<StudentToken, Long> {

	@Query("select t from StudentToken t join fetch t.student s join fetch s.company where t.tokenHash = :tokenHash and s.deletedAt is null")
	Optional<StudentToken> findByTokenHash(@Param("tokenHash") String tokenHash);

	@Transactional
	void deleteByTokenHash(String tokenHash);

	@Transactional
	void deleteByStudentId(Long studentId);

	@Transactional
	void deleteByStudentIdAndTokenHashNot(Long studentId, String tokenHash);

	@Transactional
	void deleteByStudentIdAndExpiresAtBefore(Long studentId, LocalDateTime limit);
}
