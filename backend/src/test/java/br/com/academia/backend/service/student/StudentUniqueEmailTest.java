package br.com.academia.backend.service.student;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;

import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class StudentUniqueEmailTest {

	@Test
	void refusesAnEmailAlreadyUsedByAnotherStudent() {
		StudentRepository repository = mock(StudentRepository.class);
		Student other = mock(Student.class);
		when(other.getId()).thenReturn(1L);
		when(repository.findByEmailIgnoreCase("a@b.com")).thenReturn(List.of(other));

		assertThrows(ResponseStatusException.class,
				() -> UpdateStudentService.ensureUniqueEmail(repository, " a@b.com ", null, null));
		assertDoesNotThrow(() -> UpdateStudentService.ensureUniqueEmail(repository, "a@b.com", null, 1L));
		assertDoesNotThrow(() -> UpdateStudentService.ensureUniqueEmail(repository, "", null, null));
	}
}
