package br.com.academia.backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.CommunityComment;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CommunityCommentRepository extends JpaRepository<CommunityComment, Long> {

	record Row(
		Long id,
		String content,
		LocalDateTime createdAt,
		Long studentId,
		String studentName,
		String studentImagePath,
		Long userId,
		String userName
	) {
	}

	@Query("""
			select new br.com.academia.backend.repository.CommunityCommentRepository$Row(
				c.id, c.content, c.createdAt, c.studentId, s.name, s.imagePath, c.userId, u.name)
			from CommunityComment c
			left join Student s on s.id = c.studentId
			left join User u on u.id = c.userId
			where c.post.id = :postId and (c.studentId is null or s.id is not null)
			order by c.id desc
			""")
	List<Row> latest(@Param("postId") Long postId, Limit limit);

	Optional<CommunityComment> findByIdAndPostCompanyId(Long id, Long companyId);

	boolean existsByPostCompanyIdAndStudentId(Long companyId, Long studentId);
}
