package br.com.academia.backend.repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.ChatMessage;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

	record Row(ChatMessage message, String userName) {
	}

	record Conversation(
		Long studentId,
		String studentName,
		String studentImagePath,
		boolean studentActive,
		ChatMessage message,
		LocalDateTime pinnedAt,
		LocalDateTime archivedAt,
		Boolean markedUnread,
		long unread
	) {
	}

	@Query("""
			select new br.com.academia.backend.repository.ChatMessageRepository$Row(m, u.name)
			from ChatMessage m
			left join User u on u.id = m.userId
			where m.company.id = :companyId and m.studentId = :studentId and m.id < :before
			order by m.id desc
			""")
	List<Row> page(@Param("companyId") Long companyId, @Param("studentId") Long studentId, @Param("before") Long before, Limit limit);

	@Query("""
			select new br.com.academia.backend.repository.ChatMessageRepository$Row(m, u.name)
			from ChatMessage m
			left join User u on u.id = m.userId
			where m.company.id = :companyId and m.studentId = :studentId and m.id < :before and m.deletedAt is null
			and (:pattern = '' or lower(m.content) like :pattern escape '!')
			and (:kind <> 'links' or lower(m.content) like '%http%://%')
			and (:kind <> 'media' or m.gifUrl is not null
				or exists (select a.id from ChatAttachment a where a.messageId = m.id and (a.mime like 'image/%' or a.mime like 'video/%')))
			and (:kind <> 'audio' or exists (select a.id from ChatAttachment a where a.messageId = m.id and a.mime like 'audio/%'))
			and (:kind <> 'docs' or exists (select a.id from ChatAttachment a where a.messageId = m.id
				and a.mime not like 'image/%' and a.mime not like 'video/%' and a.mime not like 'audio/%'))
			order by m.id desc
			""")
	List<Row> search(
			@Param("companyId") Long companyId,
			@Param("studentId") Long studentId,
			@Param("before") Long before,
			@Param("pattern") String pattern,
			@Param("kind") String kind,
			Limit limit);

	@Query("""
			select new br.com.academia.backend.repository.ChatMessageRepository$Row(m, u.name)
			from ChatMessage m
			left join User u on u.id = m.userId
			where m.company.id = :companyId and m.studentId = :studentId and m.id in :ids
			""")
	List<Row> rows(@Param("companyId") Long companyId, @Param("studentId") Long studentId, @Param("ids") Collection<Long> ids);

	@Query("select m.id from ChatMessage m where m.company.id = :companyId and m.studentId = :studentId and m.id > :after order by m.id")
	List<Long> idsAfter(@Param("companyId") Long companyId, @Param("studentId") Long studentId, @Param("after") Long after, Limit limit);

	Optional<ChatMessage> findByIdAndCompanyIdAndStudentId(Long id, Long companyId, Long studentId);

	@Query("""
			select new br.com.academia.backend.repository.ChatMessageRepository$Conversation(
				s.id, s.name, s.imagePath, s.isActive, m, c.pinnedAt, c.archivedAt, c.markedUnread,
				(select count(n.id) from ChatMessage n where n.company.id = :companyId and n.studentId = s.id and n.fromStaff = false and n.readAt is null))
			from ChatMessage m
			join Student s on s.id = m.studentId
			left join ChatConversation c on c.id = s.id
			where m.company.id = :companyId and m.id in (select max(l.id) from ChatMessage l where l.company.id = :companyId group by l.studentId)
			order by case when c.pinnedAt is null then 1 else 0 end, m.id desc
			""")
	List<Conversation> conversations(@Param("companyId") Long companyId, Limit limit);

	@Query("""
			select count(m.id) from ChatMessage m
			join Student s on s.id = m.studentId
			where m.company.id = :companyId and m.fromStaff = false and m.readAt is null
			""")
	long unreadByStaff(@Param("companyId") Long companyId);

	@Query("""
			select count(c.id) from ChatConversation c
			join Student s on s.id = c.id
			where c.company.id = :companyId and c.markedUnread = true
			and not exists (select m.id from ChatMessage m where m.studentId = c.id and m.fromStaff = false and m.readAt is null)
			""")
	long markedUnread(@Param("companyId") Long companyId);

	long countByCompanyIdAndStudentIdAndFromStaffTrueAndReadAtIsNull(Long companyId, Long studentId);

	@Modifying
	@Query("""
			update ChatMessage m set m.readAt = :now
			where m.company.id = :companyId and m.studentId = :studentId and m.fromStaff = :fromStaff and m.readAt is null
			""")
	int markRead(@Param("companyId") Long companyId, @Param("studentId") Long studentId, @Param("fromStaff") boolean fromStaff, @Param("now") LocalDateTime now);
}
