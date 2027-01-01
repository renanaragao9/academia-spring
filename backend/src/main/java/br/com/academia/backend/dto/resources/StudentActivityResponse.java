package br.com.academia.backend.dto.resources;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record StudentActivityResponse(
	Totals totals,
	List<Screen> screens,
	List<Button> buttons,
	List<Usage> usage,
	List<Workout> workouts
) {

	public record Totals(long students, long seconds, long views, long clicks) {
	}

	public record Screen(String screen, String source, long views, long seconds, long students) {
	}

	public record Button(String label, String screen, long clicks, long students) {
	}

	public record Usage(long id, String name, long views, long clicks, long seconds, LocalDateTime lastAt) {
	}

	public record Workout(long id, String name, LocalDate date, String sheet, String division, long series, long repetitions, long exercisesDone, long exercisesStarted, long pauses, long restSkips, LocalDateTime startedAt, LocalDateTime lastAt) {
	}
}
