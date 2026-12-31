package br.com.academia.backend.service.community;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;

import br.com.academia.backend.repository.StudentRepository.Milestone;

import org.junit.jupiter.api.Test;

class StudentMilestonesTest {

	private static final LocalDate TODAY = LocalDate.of(2026, 12, 31);

	private static Milestone student(long id, String birthDate, String entryDate) {
		return new Milestone(id, "Aluno " + id, null, birthDate == null ? null : LocalDate.parse(birthDate), entryDate == null ? null : LocalDate.parse(entryDate));
	}

	private static List<Long> ids(List<StudentMilestones.Entry> entries) {
		return entries.stream().map(entry -> entry.student().id()).toList();
	}

	@Test
	void ordersBirthdaysAcrossTheYearEnd() {
		var found = StudentMilestones.of(List.of(student(1, "2000-01-05", null), student(2, "1990-12-31", null), student(3, "1990-12-30", null), student(4, "1990-03-01", null)), TODAY);

		assertThat(ids(found.birthdays())).containsExactly(2L, 1L);
		assertThat(found.birthdays().get(1).date()).isEqualTo("2027-01-05");
		assertThat(found.includes(4L)).isFalse();
	}

	@Test
	void acceptsBirthdayOnLeapDay() {
		var found = StudentMilestones.of(List.of(student(1, "2000-02-29", null)), LocalDate.of(2027, 2, 20));

		assertThat(found.birthdays().get(0).date()).isEqualTo("2027-02-28");
	}

	@Test
	void putsWhoCompletesAYearFirstAndListsNewcomers() {
		var found = StudentMilestones.of(List.of(student(1, null, "2020-05-01"), student(2, null, "2024-12-31"), student(3, null, "2026-12-20"), student(4, null, "2026-12-31"), student(5, null, "2027-01-10")), TODAY);

		assertThat(ids(found.veterans())).containsExactly(2L, 1L, 3L, 4L);
		assertThat(ids(found.newcomers())).containsExactly(4L, 3L);
	}
}
