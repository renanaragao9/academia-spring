package br.com.academia.backend.dto.resources;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record UsageReportResponse(
	Totals totals,
	List<Screen> screens,
	List<UserUsage> users,
	List<Button> buttons,
	List<Day> days,
	List<Hour> hours,
	List<Access> recent,
	List<Person> people
) {

	public record Totals(long views, long clicks, long seconds, long users) {
	}

	public record Screen(String path, long views, long seconds, List<Visitor> visitors) {
	}

	public record Visitor(String name, long views, long seconds) {
	}

	public record UserUsage(long id, String name, long views, long clicks, long seconds, LocalDateTime lastAt) {
	}

	public record Button(String label, String path, long clicks, long users) {
	}

	public record Day(LocalDate date, long views, long seconds) {
	}

	public record Hour(int hour, long views) {
	}

	public record Access(String name, String path, LocalDateTime at) {
	}

	public record Person(long id, String name) {
	}
}
