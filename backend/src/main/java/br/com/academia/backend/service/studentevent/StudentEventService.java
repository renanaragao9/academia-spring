package br.com.academia.backend.service.studentevent;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import br.com.academia.backend.dto.requests.StudentEventRequest;
import br.com.academia.backend.entity.Student;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentEventService {

	public static final String APP = "APP";

	public static final String TOTEM = "TOTEM";

	private static final String EVENT = "INSERT INTO student_events (company_id, student_id, source, type, screen, label, seconds, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

	private static final String DIVISION = """
			SELECT s.id AS sheet_id, s.name AS sheet_name, t.name AS division_name
			FROM training_sheet_divisions d
			JOIN training_sheets s ON s.id = d.training_sheet_id
			JOIN training_divisions t ON t.id = d.training_division_id
			WHERE d.id = ? AND s.student_id = ? AND s.deleted_at IS NULL""";

	private static final String EXERCISE = """
			SELECT e.name, x.series, x.repetitions, x.load
			FROM training_exercises x
			JOIN exercises e ON e.id = x.exercise_id
			WHERE x.id = ? AND x.training_sheet_division_id = ?""";

	private final JdbcTemplate jdbc;

	public StudentEventService(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	@Transactional
	public void store(Student student, String source, StudentEventRequest request) {
		Long companyId = companyId(student);
		Timestamp now = Timestamp.valueOf(LocalDateTime.now());

		jdbc.batchUpdate(EVENT, request.events().stream()
				.map(event -> new Object[] { companyId, student.getId(), source, event.type(), event.screen(), event.label(), "TIME".equals(event.type()) ? event.seconds() : 0, now })
				.toList());
		request.workout().forEach(entry -> log(student.getId(), companyId, source, entry, now));
	}

	@Transactional
	public void checkIn(Student student, String source) {
		jdbc.update(EVENT, companyId(student), student.getId(), source, "CHECKIN", "Início", "Check-in", 0, Timestamp.valueOf(LocalDateTime.now()));
	}

	private void log(Long studentId, Long companyId, String source, StudentEventRequest.Workout entry, Timestamp now) {
		List<Map<String, Object>> divisions = jdbc.queryForList(DIVISION, entry.divisionId(), studentId);
		if (divisions.isEmpty()) {
			return;
		}
		Map<String, Object> division = divisions.get(0);
		Map<String, Object> exercise = entry.exerciseId() == null
				? Map.of()
				: jdbc.queryForList(EXERCISE, entry.exerciseId(), entry.divisionId()).stream().findFirst().orElse(Map.of());

		jdbc.update("""
				INSERT INTO workout_logs (company_id, student_id, source, type, sheet_id, sheet_name, division_id, division_name, training_exercise_id, exercise_name, done_series, total_series, repetitions, load, rest_seconds, created_at)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
				companyId, studentId, source, entry.type(), division.get("sheet_id"), division.get("sheet_name"), entry.divisionId(), division.get("division_name"),
				exercise.isEmpty() ? null : entry.exerciseId(), exercise.get("name"), entry.doneSeries(), exercise.get("series"), exercise.get("repetitions"), exercise.get("load"), entry.restSeconds(), now);
	}

	private static Long companyId(Student student) {
		return student.getCompany() == null ? null : student.getCompany().getId();
	}
}
