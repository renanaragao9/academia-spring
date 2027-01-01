package br.com.academia.backend.service.notification;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Set;

import br.com.academia.backend.security.AuthenticatedUser;

import org.junit.jupiter.api.Test;

class NotificationServiceTest {

	@Test
	void showsOnlyWhatTheUserMayView() {
		AuthenticatedUser user = new AuthenticatedUser(1L, "Ana", "ana@example.test", 1L, false, Set.of("students.view"));

		assertThat(NotificationService.allows(user, "students.view")).isTrue();
		assertThat(NotificationService.allows(user, "monthly-fees.view")).isFalse();
		assertThat(NotificationService.allows(new AuthenticatedUser(2L, "Root", "root@example.test", null, true, Set.of()), "monthly-fees.view")).isTrue();
	}

	@Test
	void summarizesTheStudentNames() {
		assertThat(NotificationService.names(List.of("Ana", "Bia"))).isEqualTo("Ana, Bia");
		assertThat(NotificationService.names(List.of("Ana", "Bia", "Caio", "Davi"))).isEqualTo("Ana, Bia, Caio e mais 1");
		assertThat(NotificationService.students(1)).isEqualTo("1 aluno");
	}
}
