package br.com.academia.backend.service.notification;

import java.sql.Date;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import br.com.academia.backend.dto.resources.NotificationPageResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

	private static final int SOON_DAYS = 7;

	private static final int ASSESSMENT_DAYS = 90;

	private static final int NAMES = 3;

	private final JdbcTemplate jdbc;

	private final NotificationStore store;

	public NotificationService(JdbcTemplate jdbc, NotificationStore store) {
		this.jdbc = jdbc;
		this.store = store;
	}

	@Transactional
	public NotificationPageResponse page(Long before, boolean unreadOnly) {
		AuthenticatedUser user = user();
		if (user.companyId() == null) {
			return new NotificationPageResponse(List.of(), false, 0, 0);
		}
		if (before == null) {
			sync(user);
		}

		return store.page(recipient(user), before, unreadOnly);
	}

	@Transactional
	public void read(Long id) {
		store.read(recipient(user()), id);
	}

	@Transactional
	public void readAll() {
		store.readAll(recipient(user()));
	}

	static boolean allows(AuthenticatedUser user, String permission) {
		return user.superAdmin() || user.permissions().contains(permission);
	}

	static String names(List<String> names) {
		String first = String.join(", ", names.stream().limit(NAMES).toList());

		return names.size() > NAMES ? first + " e mais " + (names.size() - NAMES) : first;
	}

	static String students(int count) {
		return count + (count == 1 ? " aluno" : " alunos");
	}

	private static AuthenticatedUser user() {
		return CurrentUser.get().orElseThrow();
	}

	private static NotificationStore.Recipient recipient(AuthenticatedUser user) {
		return new NotificationStore.Recipient(user.companyId(), user.id(), null);
	}

	private void sync(AuthenticatedUser user) {
		LocalDate today = LocalDate.now();
		Date now = Date.valueOf(today);
		Date soon = Date.valueOf(today.plusDays(SOON_DAYS));

		if (allows(user, "monthly-fees.view")) {
			String fees = "EXISTS (SELECT 1 FROM monthly_fees m WHERE m.student_id = s.id AND m.deleted_at IS NULL AND m.status = 'pending' AND ";
			add(user, today, "FEES_OVERDUE", "fee", "com mensalidade atrasada", "/app/mensalidades", fees + "m.due_date < ?)", now);
			add(user, today, "FEES_DUE", "fee", "com mensalidade vencendo em 7 dias", "/app/mensalidades", fees + "m.due_date BETWEEN ? AND ?)", now, soon);
		}
		if (allows(user, "training-sheets.view")) {
			add(user, today, "SHEETS_ENDING", "sheet", "com ficha vencendo em 7 dias", "/app/fichas",
					"EXISTS (SELECT 1 FROM training_sheets t WHERE t.student_id = s.id AND t.deleted_at IS NULL AND t.is_active AND t.end_date BETWEEN ? AND ?)", now, soon);
		}
		if (allows(user, "assessments.view")) {
			add(user, today, "ASSESSMENTS_DUE", "assessment", "sem avaliação há 90 dias", "/app/avaliacoes",
					"NOT EXISTS (SELECT 1 FROM assessments a WHERE a.student_id = s.id AND a.deleted_at IS NULL AND coalesce(a.start_date, cast(a.created_at AS date)) >= ?)", Date.valueOf(today.minusDays(ASSESSMENT_DAYS)));
		}
		if (allows(user, "students.view")) {
			add(user, today, "BIRTHDAYS", "birthday", "fazendo aniversário hoje", "/app/alunos",
					"extract(month FROM s.birth_date) = ? AND extract(day FROM s.birth_date) = ?", today.getMonthValue(), today.getDayOfMonth());
		}
	}

	private void add(AuthenticatedUser user, LocalDate today, String type, String kind, String subject, String href, String condition, Object... values) {
		List<Object> params = new ArrayList<>(List.of(user.companyId()));
		params.addAll(List.of(values));
		List<String> names = jdbc.queryForList(
				"SELECT s.name FROM students s WHERE s.company_id = ? AND s.deleted_at IS NULL AND s.is_active AND " + condition + " ORDER BY s.name",
				String.class,
				params.toArray());
		if (!names.isEmpty()) {
			store.add(recipient(user), new NotificationStore.Notice(type + ":" + names.size() + ":" + today, kind, students(names.size()) + " " + subject, names(names), href));
		}
	}
}
