package br.com.academia.backend.service.student;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.repository.StudentTokenRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailSendException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class ResetStudentPasswordServiceTest {

	private final StudentRepository repository = mock(StudentRepository.class);

	private final ShowStudentService show = mock(ShowStudentService.class);

	private final PasswordEncoder encoder = mock(PasswordEncoder.class);

	private final StudentTokenRepository tokens = mock(StudentTokenRepository.class);

	private final StudentPasswordMailer mailer = mock(StudentPasswordMailer.class);

	private final ResetStudentPasswordService service = new ResetStudentPasswordService(repository, show, encoder, tokens, mailer);

	private final Student student = new Student();

	@BeforeEach
	void prepare() {
		student.setName("Ana Beatriz");
		student.setEmail("ana@example.com");
		student.setPassword("antiga");
		when(show.find(1L)).thenReturn(student);
		when(encoder.encode(anyString())).thenAnswer(call -> "hash:" + call.getArgument(0));
	}

	@Test
	void savesAndSendsTheSameTemporaryPassword() {
		service.run(1L);

		ArgumentCaptor<String> password = ArgumentCaptor.forClass(String.class);
		verify(mailer).send(eq(student), password.capture());
		assertEquals("hash:" + password.getValue(), student.getPassword());
		verify(repository).saveAndFlush(student);
	}

	@Test
	void disconnectsTheStudentFromOtherDevices() {
		service.run(1L);

		verify(tokens).deleteByStudentId(1L);
	}

	@Test
	void failsWhenTheEmailIsNotSent() {
		doThrow(new MailSendException("fora do ar")).when(mailer).send(any(), anyString());

		ResponseStatusException failure = assertThrows(ResponseStatusException.class, () -> service.run(1L));

		assertEquals(HttpStatus.BAD_GATEWAY, failure.getStatusCode());
	}

	@Test
	void refusesStudentsWithoutEmail() {
		student.setEmail(" ");

		ResponseStatusException failure = assertThrows(ResponseStatusException.class, () -> service.run(1L));

		assertEquals(HttpStatus.BAD_REQUEST, failure.getStatusCode());
		assertEquals("antiga", student.getPassword());
		verifyNoInteractions(mailer, tokens, repository);
	}

	@Test
	void writesTheTemporaryPasswordInTheEmail() {
		var content = StudentPasswordMailer.content("Ana Beatriz", "ana@example.com", "Xy7pQm2Ka9", "https://academia.example/aluno/entrar");

		assertTrue(content.asText().contains("Olá, Ana!"));
		assertTrue(content.asText().contains("Senha temporária: Xy7pQm2Ka9"));
		assertTrue(content.asText().contains("https://academia.example/aluno/entrar"));
	}
}
