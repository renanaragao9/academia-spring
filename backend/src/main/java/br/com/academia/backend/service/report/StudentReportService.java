package br.com.academia.backend.service.report;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import br.com.academia.backend.dto.resources.StudentActivityResponse;
import br.com.academia.backend.dto.resources.StudentReportResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentReportService {

	private static final int ABSENT_DAYS = 14;

	private final JdbcTemplate jdbc;

	public StudentReportService(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	@Transactional(readOnly = true)
	public StudentReportResponse report(LocalDate from, LocalDate to) {
		validate(from, to);

		return new StudentReportResponse(
				totals(from, to),
				checkIns(from, to, "SELECT cast(c.created_at AS date) AS day, count(*) AS total", "GROUP BY day ORDER BY day",
						(row, index) -> new StudentReportResponse.Day(row.getDate("day").toLocalDate(), row.getLong("total"))),
				slots(from, to, "isodow"),
				slots(from, to, "hour"),
				checkIns(from, to, "SELECT s.id, s.name, count(*) AS total, max(c.created_at) AS last_at", "GROUP BY s.id, s.name ORDER BY total DESC, s.name LIMIT 50",
						(row, index) -> new StudentReportResponse.Frequency(row.getLong("id"), row.getString("name"), row.getLong("total"), row.getTimestamp("last_at").toLocalDateTime())),
				absent());
	}

	@Transactional(readOnly = true)
	public StudentActivityResponse activity(LocalDate from, LocalDate to) {
		validate(from, to);
		String sums = "count(*) FILTER (WHERE a.type = 'VIEW') AS views, count(*) FILTER (WHERE a.type = 'CLICK') AS clicks, coalesce(sum(a.seconds), 0) AS seconds";

		return new StudentActivityResponse(
				activity(from, to, "student_events", "SELECT count(DISTINCT s.id) AS students, " + sums, "",
						(row, index) -> new StudentActivityResponse.Totals(row.getLong("students"), row.getLong("seconds"), row.getLong("views"), row.getLong("clicks"))).get(0),
				activity(from, to, "student_events", "SELECT a.screen, a.source, count(DISTINCT s.id) AS students, " + sums, "GROUP BY a.screen, a.source ORDER BY views DESC, seconds DESC",
						(row, index) -> new StudentActivityResponse.Screen(row.getString("screen"), row.getString("source"), row.getLong("views"), row.getLong("seconds"), row.getLong("students"))),
				activity(from, to, "student_events", "SELECT a.label, a.screen, count(*) AS clicks, count(DISTINCT s.id) AS students", "AND a.type = 'CLICK' GROUP BY a.label, a.screen ORDER BY clicks DESC, a.label LIMIT 50",
						(row, index) -> new StudentActivityResponse.Button(row.getString("label"), row.getString("screen"), row.getLong("clicks"), row.getLong("students"))),
				activity(from, to, "student_events", "SELECT s.id, s.name, max(a.created_at) AS last_at, " + sums, "GROUP BY s.id, s.name ORDER BY seconds DESC, views DESC LIMIT 50",
						(row, index) -> new StudentActivityResponse.Usage(row.getLong("id"), row.getString("name"), row.getLong("views"), row.getLong("clicks"), row.getLong("seconds"), row.getTimestamp("last_at").toLocalDateTime())),
				workouts(from, to));
	}

	private List<StudentActivityResponse.Workout> workouts(LocalDate from, LocalDate to) {
		Scope scope = scope("a.company_id");
		List<Object> params = new ArrayList<>(List.of(Timestamp.valueOf(from.atStartOfDay()), Timestamp.valueOf(to.plusDays(1).atStartOfDay())));
		params.addAll(scope.params());

		return jdbc.query("""
				WITH logs AS (
					SELECT a.*, cast(a.created_at AS date) AS day FROM workout_logs a
					WHERE a.created_at >= ? AND a.created_at < ?""" + scope.sql() + """

				), latest AS (
					SELECT DISTINCT ON (student_id, day, division_id, training_exercise_id) student_id, day, division_id, done_series, total_series, repetitions
					FROM logs WHERE type IN ('SERIES', 'UNDO') AND training_exercise_id IS NOT NULL
					ORDER BY student_id, day, division_id, training_exercise_id, created_at DESC, id DESC
				), exercises AS (
					SELECT student_id, day, division_id,
						sum(done_series) AS series,
						sum(done_series * coalesce(cast(substring(repetitions FROM '^[0-9]{1,4}') AS integer), 0)) AS repetitions,
						count(*) FILTER (WHERE done_series >= total_series) AS done,
						count(*) FILTER (WHERE done_series > 0) AS started
					FROM latest GROUP BY student_id, day, division_id
				), sessions AS (
					SELECT student_id, day, division_id, max(sheet_name) AS sheet_name, max(division_name) AS division_name,
						count(*) FILTER (WHERE type = 'PAUSE') AS pauses,
						count(*) FILTER (WHERE type = 'REST_SKIP') AS skips,
						min(created_at) AS started_at, max(created_at) AS last_at
					FROM logs GROUP BY student_id, day, division_id
				)
				SELECT s.id, s.name, w.*, coalesce(x.series, 0) AS series, coalesce(x.repetitions, 0) AS repetitions, coalesce(x.done, 0) AS done, coalesce(x.started, 0) AS started
				FROM sessions w
				JOIN students s ON s.id = w.student_id AND s.deleted_at IS NULL
				LEFT JOIN exercises x ON x.student_id = w.student_id AND x.day = w.day AND x.division_id = w.division_id
				ORDER BY w.last_at DESC LIMIT 100""",
				(row, index) -> new StudentActivityResponse.Workout(row.getLong("id"), row.getString("name"), row.getDate("day").toLocalDate(), row.getString("sheet_name"), row.getString("division_name"),
						row.getLong("series"), row.getLong("repetitions"), row.getLong("done"), row.getLong("started"), row.getLong("pauses"), row.getLong("skips"),
						row.getTimestamp("started_at").toLocalDateTime(), row.getTimestamp("last_at").toLocalDateTime()),
				params.toArray());
	}

	private <T> List<T> activity(LocalDate from, LocalDate to, String table, String select, String tail, RowMapper<T> mapper) {
		Scope scope = scope("a.company_id");
		List<Object> params = new ArrayList<>(List.of(Timestamp.valueOf(from.atStartOfDay()), Timestamp.valueOf(to.plusDays(1).atStartOfDay())));
		params.addAll(scope.params());

		return jdbc.query(
				select + " FROM " + table + " a JOIN students s ON s.id = a.student_id WHERE s.deleted_at IS NULL AND a.created_at >= ? AND a.created_at < ?" + scope.sql() + " " + tail,
				mapper,
				params.toArray());
	}

	private static void validate(LocalDate from, LocalDate to) {
		if (to.isBefore(from) || from.plusYears(1).isBefore(to)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um período de até um ano.");
		}
	}

	private StudentReportResponse.Totals totals(LocalDate from, LocalDate to) {
		long[] period = checkIns(from, to, "SELECT count(*) AS total, count(DISTINCT s.id) AS students", "",
				(row, index) -> new long[] { row.getLong("total"), row.getLong("students") }).get(0);
		Scope scope = scope("s.company_id");

		return jdbc.queryForObject(
				"SELECT count(*) AS active, count(*) FILTER (WHERE s.last_check_in_at IS NULL) AS never FROM students s WHERE s.deleted_at IS NULL AND s.is_active" + scope.sql(),
				(row, index) -> new StudentReportResponse.Totals(period[0], period[1], row.getLong("active"), row.getLong("never")),
				scope.params().toArray());
	}

	private List<StudentReportResponse.Slot> slots(LocalDate from, LocalDate to, String part) {
		return checkIns(from, to, "SELECT cast(extract(" + part + " FROM c.created_at) AS integer) AS slot, count(*) AS total", "GROUP BY slot ORDER BY slot",
				(row, index) -> new StudentReportResponse.Slot(row.getInt("slot"), row.getLong("total")));
	}

	private List<StudentReportResponse.Absent> absent() {
		Scope scope = scope("s.company_id");
		List<Object> params = new ArrayList<>(List.of(Timestamp.valueOf(LocalDate.now().minusDays(ABSENT_DAYS - 1L).atStartOfDay())));
		params.addAll(scope.params());

		return jdbc.query(
				"SELECT s.id, s.name, s.last_check_in_at FROM students s WHERE s.deleted_at IS NULL AND s.is_active AND s.last_check_in_at < ?" + scope.sql() + " ORDER BY s.last_check_in_at",
				(row, index) -> new StudentReportResponse.Absent(row.getLong("id"), row.getString("name"), row.getTimestamp("last_check_in_at").toLocalDateTime()),
				params.toArray());
	}

	private <T> List<T> checkIns(LocalDate from, LocalDate to, String select, String tail, RowMapper<T> mapper) {
		Scope scope = scope("c.company_id");
		List<Object> params = new ArrayList<>(List.of(Timestamp.valueOf(from.atStartOfDay()), Timestamp.valueOf(to.plusDays(1).atStartOfDay())));
		params.addAll(scope.params());

		return jdbc.query(
				select + " FROM check_ins c JOIN students s ON s.id = c.student_id WHERE s.deleted_at IS NULL AND c.created_at >= ? AND c.created_at < ?" + scope.sql() + " " + tail,
				mapper,
				params.toArray());
	}

	private static Scope scope(String column) {
		AuthenticatedUser user = CurrentUser.get().orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Não autenticado."));

		if (user.companyId() != null) {
			return new Scope(" AND " + column + " = ?", List.of(user.companyId()));
		}

		return new Scope(user.superAdmin() ? "" : " AND " + column + " IS NULL", List.of());
	}

	private record Scope(String sql, List<Object> params) {
	}
}
