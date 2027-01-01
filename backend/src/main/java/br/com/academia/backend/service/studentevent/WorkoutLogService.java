package br.com.academia.backend.service.studentevent;

import java.util.List;

import br.com.academia.backend.dto.resources.WorkoutLogResponse;
import br.com.academia.backend.service.student.ShowStudentService;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkoutLogService {

	private final JdbcTemplate jdbc;

	private final ShowStudentService showStudentService;

	public WorkoutLogService(JdbcTemplate jdbc, ShowStudentService showStudentService) {
		this.jdbc = jdbc;
		this.showStudentService = showStudentService;
	}

	@Transactional(readOnly = true)
	public List<WorkoutLogResponse> index(Long studentId) {
		showStudentService.find(studentId);

		return jdbc.query(
				"SELECT * FROM workout_logs WHERE student_id = ? ORDER BY created_at DESC, id DESC LIMIT 1000",
				(row, index) -> new WorkoutLogResponse(row.getLong("id"), row.getString("type"), row.getString("source"), row.getLong("division_id"), row.getString("sheet_name"), row.getString("division_name"),
						row.getObject("training_exercise_id", Long.class), row.getString("exercise_name"), row.getObject("done_series", Integer.class), row.getObject("total_series", Integer.class),
						row.getString("repetitions"), row.getBigDecimal("load"), row.getObject("rest_seconds", Integer.class), row.getTimestamp("created_at").toLocalDateTime()),
				studentId);
	}
}
