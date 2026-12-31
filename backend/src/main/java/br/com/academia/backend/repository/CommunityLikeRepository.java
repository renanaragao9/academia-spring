package br.com.academia.backend.repository;

import java.util.Collection;
import java.util.Set;

import br.com.academia.backend.entity.CommunityLike;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface CommunityLikeRepository extends JpaRepository<CommunityLike, Long> {

	@Query("select l.post.id from CommunityLike l where l.post.id in :postIds and (l.studentId = :studentId or l.userId = :userId)")
	Set<Long> likedPosts(@Param("postIds") Collection<Long> postIds, @Param("studentId") Long studentId, @Param("userId") Long userId);

	@Modifying
	@Transactional
	@Query(value = """
			insert into community_likes (post_id, student_id, user_id, created_at)
			values (:postId, cast(:studentId as bigint), cast(:userId as bigint), now()) on conflict do nothing
			""", nativeQuery = true)
	void like(@Param("postId") Long postId, @Param("studentId") Long studentId, @Param("userId") Long userId);

	@Modifying
	@Transactional
	@Query("delete from CommunityLike l where l.post.id = :postId and (l.studentId = :studentId or l.userId = :userId)")
	void unlike(@Param("postId") Long postId, @Param("studentId") Long studentId, @Param("userId") Long userId);

	long countByPostId(Long postId);
}
