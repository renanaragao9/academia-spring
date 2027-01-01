package br.com.academia.backend.dto.resources;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record StudentReportResponse(
	Totals totals,
	List<Day> days,
	List<Slot> weekdays,
	List<Slot> hours,
	List<Frequency> frequent,
	List<Absent> absent
) {

	public record Totals(long checkIns, long students, long activeStudents, long neverCame) {
	}

	public record Day(LocalDate date, long checkIns) {
	}

	public record Slot(int slot, long checkIns) {
	}

	public record Frequency(long id, String name, long checkIns, LocalDateTime lastAt) {
	}

	public record Absent(long id, String name, LocalDateTime lastAt) {
	}
}
