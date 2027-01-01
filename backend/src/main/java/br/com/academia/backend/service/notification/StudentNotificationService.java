package br.com.academia.backend.service.notification;

import java.sql.Date;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import br.com.academia.backend.dto.resources.NotificationPageResponse;
import br.com.academia.backend.entity.Student;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentNotificationService {

	private static final int SOON_DAYS = 7;

	private static final int RECENT_DAYS = 14;

	private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

	private final JdbcTemplate jdbc;

	private final NotificationStore store;

	public StudentNotificationService(JdbcTemplate jdbc, NotificationStore store) {
		this.jdbc = jdbc;
		this.store = store;
	}

	@Transactional
	public NotificationPageResponse page(Student student, Long before, boolean unreadOnly) {
		if (before == null) {
			sync(student);
		}

		return store.page(recipient(student), before, unreadOnly);
	}

	@Transactional
	public void read(Student student, Long id) {
		store.read(recipient(student), id);
	}

	@Transactional
	public void readAll(Student student) {
		store.readAll(recipient(student));
	}

	private static NotificationStore.Recipient recipient(Student student) {
		return new NotificationStore.Recipient(student.getCompany().getId(), null, student.getId());
	}

	private void sync(Student student) {
		LocalDate today = LocalDate.now();
		LocalDate soon = today.plusDays(SOON_DAYS);
		NotificationStore.Recipient recipient = recipient(student);

		jdbc.query("""
				SELECT m.id, p.name, m.due_date FROM monthly_fees m JOIN plan_types p ON p.id = m.plan_type_id
				WHERE m.student_id = ? AND m.deleted_at IS NULL AND m.status = 'pending' AND m.due_date <= ? ORDER BY m.due_date""",
				row -> {
					LocalDate due = row.getDate("due_date").toLocalDate();
					boolean overdue = due.isBefore(today);
					store.add(recipient, new NotificationStore.Notice("fee:" + row.getLong("id") + ":" + overdue, "fee",
							overdue ? "Mensalidade vencida" : "Mensalidade perto de vencer", row.getString("name") + " · " + DATE.format(due), "/aluno/pagamentos"));
				}, student.getId(), Date.valueOf(soon));

		jdbc.query("""
				SELECT id, name, start_date, end_date FROM training_sheets
				WHERE student_id = ? AND deleted_at IS NULL AND is_active AND (start_date IS NULL OR start_date <= ?) AND (end_date IS NULL OR end_date >= ?)""",
				row -> {
					Date end = row.getDate("end_date");
					Date start = row.getDate("start_date");
					if (end != null && !end.toLocalDate().isAfter(soon)) {
						store.add(recipient, new NotificationStore.Notice("sheet-end:" + row.getLong("id"), "sheet", "Sua ficha está perto de vencer",
								row.getString("name") + " · " + DATE.format(end.toLocalDate()), "/aluno/treino"));
					} else if (start != null && !start.toLocalDate().isBefore(today.minusDays(SOON_DAYS))) {
						store.add(recipient, new NotificationStore.Notice("sheet-new:" + row.getLong("id"), "sheet", "Você tem uma ficha nova", row.getString("name"), "/aluno/treino"));
					}
				}, student.getId(), Date.valueOf(today), Date.valueOf(today));

		jdbc.query("""
				SELECT id, content FROM community_posts
				WHERE company_id = ? AND student_id IS NULL AND created_at >= ? ORDER BY created_at""",
				row -> {
					String content = row.getString("content");
					store.add(recipient, new NotificationStore.Notice("post:" + row.getLong("id"), "academy", "Aviso da academia",
							content == null || content.isBlank() ? "Nova foto publicada" : content, "/aluno/comunidade"));
				}, recipient.companyId(), Timestamp.valueOf(today.minusDays(RECENT_DAYS).atStartOfDay()));
	}
}
