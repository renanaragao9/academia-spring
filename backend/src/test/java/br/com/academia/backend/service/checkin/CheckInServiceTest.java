package br.com.academia.backend.service.checkin;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.CheckIn;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.CheckInRepository;
import br.com.academia.backend.service.student.ShowStudentService;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class CheckInServiceTest {

	private final CheckInRepository repository = mock(CheckInRepository.class);

	private final ShowStudentService students = mock(ShowStudentService.class);

	private final CheckInService service = new CheckInService(repository, students);

	@Test
	void registersOncePerDay() {
		Student student = new Student();
		student.setLastCheckInAt(LocalDateTime.now().minusDays(1));
		when(students.find(1L)).thenReturn(student);
		when(repository.save(any(CheckIn.class))).thenAnswer(call -> call.getArgument(0));

		assertNotNull(service.store(1L).createdAt());
		assertThrows(ResponseStatusException.class, () -> service.store(1L));
	}

	@Test
	void refusesInactiveStudents() {
		Student student = new Student();
		student.setActive(false);
		when(students.find(1L)).thenReturn(student);

		assertThrows(ResponseStatusException.class, () -> service.store(1L));
	}
}
