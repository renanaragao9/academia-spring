package br.com.academia.backend.service.appstudent;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import br.com.academia.backend.dto.requests.AppStudentLoginRequest;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.StudentToken;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.repository.StudentTokenRepository;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class AppStudentAuthServiceTest {

	private static final AppStudentLoginRequest LOGIN = new AppStudentLoginRequest("aluno@example.test", "certa", null);

	private final StudentRepository students = mock(StudentRepository.class);

	private final StudentTokenRepository tokens = mock(StudentTokenRepository.class);

	private final PasswordEncoder encoder = mock(PasswordEncoder.class);

	private final AppStudentAuthService service = new AppStudentAuthService(students, tokens, encoder);

	@Test
	void entersWhenOnlyOneCompanyMatchesThePassword() {
		Student match = student("certa", true);
		found(match, student("outra", true));

		assertThat(service.login(LOGIN).token()).isNotBlank();
		assertThat(match.getLastAccessAt()).isNotNull();
	}

	@Test
	void asksForTheCompanyWithoutCreatingToken() {
		found(student("certa", true), student("certa", true));

		assertThat(service.login(LOGIN).token()).isNull();
		assertThat(service.login(LOGIN).companies()).hasSize(2);
		verify(tokens, never()).save(any());
	}

	@Test
	void refusesWrongPasswordAndInactiveStudent() {
		found(student("outra", true));
		assertThatThrownBy(() -> service.login(LOGIN)).isInstanceOf(ResponseStatusException.class).hasMessageContaining("401");

		found(student("certa", false));
		assertThatThrownBy(() -> service.login(LOGIN)).isInstanceOf(ResponseStatusException.class).hasMessageContaining("403");
	}

	@Test
	void refusesMissingAndExpiredToken() {
		StudentToken token = new StudentToken();
		token.setStudent(student("certa", true));
		token.setExpiresAt(LocalDateTime.now().plusDays(1));
		when(tokens.findByTokenHash(anyString())).thenReturn(Optional.of(token));
		assertThat(service.require("token")).isSameAs(token.getStudent());
		assertThatThrownBy(() -> service.require(null)).isInstanceOf(ResponseStatusException.class).hasMessageContaining("401");

		token.setExpiresAt(LocalDateTime.now().minusMinutes(1));
		assertThatThrownBy(() -> service.require("token")).isInstanceOf(ResponseStatusException.class).hasMessageContaining("401");
	}

	private void found(Student... matches) {
		when(students.findByEmailIgnoreCase(LOGIN.email())).thenReturn(List.of(matches));
		when(encoder.matches("certa", "certa")).thenReturn(true);
	}

	private static Student student(String password, boolean active) {
		Student student = new Student();
		student.setCompany(new Company());
		student.setPassword(password);
		student.setActive(active);

		return student;
	}
}
