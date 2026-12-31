package br.com.academia.backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.CommunityPost;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {

	record Row(
		Long id,
		String content,
		String imagePath,
		LocalDateTime createdAt,
		Long studentId,
		String studentName,
		String studentImagePath,
		Long userId,
		String userName,
		long likes,
		long comments
	) {
	}

	@Query("""
			select new br.com.academia.backend.repository.CommunityPostRepository$Row(
				p.id, p.content, p.imagePath, p.createdAt, p.studentId, s.name, s.imagePath, p.userId, u.name,
				(select count(l.id) from CommunityLike l where l.post = p),
				(select count(c.id) from CommunityComment c left join Student cs on cs.id = c.studentId where c.post = p and (c.studentId is null or cs.id is not null)))
			from CommunityPost p
			left join Student s on s.id = p.studentId
			left join User u on u.id = p.userId
			where p.company.id = :companyId and p.id < :before and (p.studentId is null or s.id is not null)
			order by p.id desc
			""")
	List<Row> feed(@Param("companyId") Long companyId, @Param("before") Long before, Limit limit);

	@Query("""
			select p from CommunityPost p
			left join Student s on s.id = p.studentId
			where p.id = :id and p.company.id = :companyId and (p.studentId is null or s.id is not null)
			""")
	Optional<CommunityPost> findVisible(@Param("id") Long id, @Param("companyId") Long companyId);

	List<CommunityPost> findByCompanyIdAndStudentIdIsNullOrderByIdDesc(Long companyId, Limit limit);

	boolean existsByCompanyIdAndStudentId(Long companyId, Long studentId);
}
