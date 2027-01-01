package br.com.academia.backend.service.notification;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import br.com.academia.backend.dto.resources.NotificationPageResponse;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
class NotificationStore {

	static final int PAGE_SIZE = 20;

	record Recipient(Long companyId, Long userId, Long studentId) {

		String column() {
			return userId == null ? "student_id" : "user_id";
		}

		Long id() {
			return userId == null ? studentId : userId;
		}
	}

	record Notice(String key, String kind, String title, String description, String href) {
	}

	private final JdbcTemplate jdbc;

	NotificationStore(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	void add(Recipient recipient, Notice notice) {
		jdbc.update("""
				INSERT INTO notifications (company_id, user_id, student_id, dedup_key, kind, title, description, href, created_at)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING""",
				recipient.companyId(), recipient.userId(), recipient.studentId(), notice.key(), notice.kind(), cut(notice.title(), 160), cut(notice.description(), 255), notice.href(),
				Timestamp.valueOf(LocalDateTime.now()));
	}

	NotificationPageResponse page(Recipient recipient, Long before, boolean unreadOnly) {
		String owner = recipient.column() + " = ?";
		List<Object> params = new ArrayList<>(List.of(recipient.id()));
		String where = owner;
		if (unreadOnly) {
			where += " AND read_at IS NULL";
		}
		if (before != null) {
			where += " AND id < ?";
			params.add(before);
		}
		params.add(PAGE_SIZE + 1);
		List<NotificationPageResponse.Item> found = jdbc.query(
				"SELECT id, kind, title, description, href, created_at, read_at FROM notifications WHERE " + where + " ORDER BY id DESC LIMIT ?",
				(row, index) -> new NotificationPageResponse.Item(row.getLong("id"), row.getString("kind"), row.getString("title"), row.getString("description"), row.getString("href"),
						row.getTimestamp("created_at").toLocalDateTime(), row.getTimestamp("read_at") != null),
				params.toArray());

		return new NotificationPageResponse(
				found.stream().limit(PAGE_SIZE).toList(),
				found.size() > PAGE_SIZE,
				count("SELECT count(*) FROM notifications WHERE " + owner + " AND read_at IS NULL", recipient),
				count("SELECT count(*) FROM notifications WHERE " + owner, recipient));
	}

	void read(Recipient recipient, Long id) {
		jdbc.update("UPDATE notifications SET read_at = ? WHERE read_at IS NULL AND id = ? AND " + recipient.column() + " = ?", Timestamp.valueOf(LocalDateTime.now()), id, recipient.id());
	}

	void readAll(Recipient recipient) {
		jdbc.update("UPDATE notifications SET read_at = ? WHERE read_at IS NULL AND " + recipient.column() + " = ?", Timestamp.valueOf(LocalDateTime.now()), recipient.id());
	}

	private long count(String sql, Recipient recipient) {
		Long total = jdbc.queryForObject(sql, Long.class, recipient.id());

		return total == null ? 0 : total;
	}

	private static String cut(String text, int size) {
		return text.length() <= size ? text : text.substring(0, size);
	}
}
