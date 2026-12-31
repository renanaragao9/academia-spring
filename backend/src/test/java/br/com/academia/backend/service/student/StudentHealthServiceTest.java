package br.com.academia.backend.service.student;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

import java.util.Set;

import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.security.AuthenticatedUser;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

class StudentHealthServiceTest {

	@AfterEach
	void clear() {
		SecurityContextHolder.clearContext();
	}

	@Test
	void refusesUsersWithoutTheHealthPermission() {
		AuthenticatedUser user = new AuthenticatedUser(1L, "n", "e@e.com", 1L, false, Set.of("students.view", "students.update"));
		SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, null, user.authorities()));
		ShowStudentService show = mock(ShowStudentService.class);
		StudentHealthService service = new StudentHealthService(show, mock(StudentRepository.class));

		assertThrows(ResponseStatusException.class, () -> service.show(1L));
		assertThrows(ResponseStatusException.class, () -> service.update(1L, "x"));
		verifyNoInteractions(show);
	}
}
