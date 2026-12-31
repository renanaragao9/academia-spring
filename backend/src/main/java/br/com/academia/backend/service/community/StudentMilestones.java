package br.com.academia.backend.service.community;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

import br.com.academia.backend.repository.StudentRepository.Milestone;

public record StudentMilestones(List<Entry> birthdays, List<Entry> veterans, List<Entry> newcomers) {

	static final int WINDOW_DAYS = 30;

	static final int LIMIT = 20;

	public record Entry(Milestone student, LocalDate date) {
	}

	public static StudentMilestones of(List<Milestone> students, LocalDate today) {
		List<Entry> birthdays = students.stream()
				.filter(student -> student.birthDate() != null)
				.map(student -> new Entry(student, next(student.birthDate(), today)))
				.filter(entry -> ChronoUnit.DAYS.between(today, entry.date()) <= WINDOW_DAYS)
				.sorted(Comparator.comparing(Entry::date).thenComparing(entry -> entry.student().name()))
				.limit(LIMIT)
				.toList();
		List<Entry> entered = students.stream()
				.filter(student -> student.entryDate() != null && !student.entryDate().isAfter(today))
				.map(student -> new Entry(student, student.entryDate()))
				.toList();
		List<Entry> veterans = entered.stream()
				.sorted(Comparator.comparing((Entry entry) -> !completesYear(entry.date(), today)).thenComparing(Entry::date).thenComparing(entry -> entry.student().name()))
				.limit(LIMIT)
				.toList();
		List<Entry> newcomers = entered.stream()
				.filter(entry -> ChronoUnit.DAYS.between(entry.date(), today) <= WINDOW_DAYS)
				.sorted(Comparator.comparing(Entry::date).reversed().thenComparing(entry -> entry.student().name()))
				.limit(LIMIT)
				.toList();

		return new StudentMilestones(birthdays, veterans, newcomers);
	}

	public boolean includes(Long studentId) {
		return Stream.of(birthdays, veterans, newcomers).flatMap(List::stream).anyMatch(entry -> entry.student().id().equals(studentId));
	}

	private static LocalDate next(LocalDate birthDate, LocalDate today) {
		LocalDate thisYear = birthDate.withYear(today.getYear());

		return thisYear.isBefore(today) ? birthDate.withYear(today.getYear() + 1) : thisYear;
	}

	private static boolean completesYear(LocalDate entryDate, LocalDate today) {
		return entryDate.isBefore(today) && entryDate.withYear(today.getYear()).equals(today);
	}
}
