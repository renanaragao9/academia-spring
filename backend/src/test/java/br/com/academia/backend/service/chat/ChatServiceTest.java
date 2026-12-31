package br.com.academia.backend.service.chat;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.ChatMessage;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ChatAttachmentRepository;
import br.com.academia.backend.repository.ChatConversationRepository;
import br.com.academia.backend.repository.ChatMessageRepository;
import br.com.academia.backend.repository.StudentRepository;

import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

class ChatServiceTest {

	private final ChatMessageRepository messages = mock(ChatMessageRepository.class);

	private final StudentRepository students = mock(StudentRepository.class);

	private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);

	private final ChatService service = new ChatService(
			messages,
			mock(ChatAttachmentRepository.class),
			mock(ChatConversationRepository.class),
			students,
			mock(ChatFileStorage.class),
			mock(ChatSocketHandler.class),
			events);

	private final Company company = mock(Company.class);

	private final Student student = mock(Student.class);

	private final ChatMember studentMember;

	private final ChatMember staffMember;

	ChatServiceTest() {
		when(company.getId()).thenReturn(1L);
		when(student.getId()).thenReturn(5L);
		when(student.getCompany()).thenReturn(company);
		studentMember = ChatMember.student(student);
		staffMember = new ChatMember(company, student, 9L);
	}

	private static ChatMessage fromStaff(Long userId) {
		ChatMessage message = new ChatMessage();
		message.setFromStaff(true);
		message.setUserId(userId);
		message.setContent("Oi");
		ReflectionTestUtils.setField(message, "id", 3L);

		return message;
	}

	@Test
	void hidesTheStaffNameFromTheStudent() {
		when(messages.page(anyLong(), anyLong(), anyLong(), any())).thenReturn(List.of(new ChatMessageRepository.Row(fromStaff(9L), "Paula")));

		var seenByStudent = service.page(studentMember, null).messages().get(0);
		var seenByStaff = service.page(staffMember, null).messages().get(0);
		assertThat(seenByStudent.userName()).isNull();
		assertThat(seenByStudent.mine()).isFalse();
		assertThat(seenByStudent.editable()).isFalse();
		assertThat(seenByStaff.userName()).isEqualTo("Paula");
		assertThat(seenByStaff.mine()).isTrue();
		assertThat(seenByStaff.editable()).isTrue();
	}

	@Test
	void refusesStudentOfAnotherCompanyAndInactiveStudent() {
		assertThatThrownBy(() -> service.staff(company, 6L, 9L)).isInstanceOf(NotFoundException.class);
		assertThatThrownBy(() -> service.send(staffMember, "Oi", null, null)).isInstanceOf(ResponseStatusException.class).hasMessageContaining("409");
		verify(messages, never()).saveAndFlush(any());
	}

	@Test
	void changesOnlyOwnMessages() {
		when(messages.findByIdAndCompanyIdAndStudentId(3L, 1L, 5L)).thenReturn(Optional.of(fromStaff(8L)));

		assertThatThrownBy(() -> service.edit(staffMember, 3L, "Outra")).hasMessageContaining("403");
		assertThatThrownBy(() -> service.edit(studentMember, 3L, "Outra")).hasMessageContaining("403");
		assertThatThrownBy(() -> service.delete(studentMember, 3L)).hasMessageContaining("403");
	}

	@Test
	void notifiesOnlyWhenSomethingWasRead() {
		service.read(studentMember);
		verify(events, never()).publishEvent(any(Object.class));

		when(messages.markRead(anyLong(), anyLong(), anyBoolean(), any())).thenReturn(2);
		service.read(studentMember);
		verify(events).publishEvent((Object) new ChatEvent(1L, 5L, null, false, false));
	}
}
