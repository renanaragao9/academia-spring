package br.com.academia.backend.service.assessmentdraft;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import br.com.academia.backend.dto.requests.AssessmentDraftRequest;
import br.com.academia.backend.entity.AssessmentDraft;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.AssessmentDraftRepository;
import br.com.academia.backend.service.user.ShowUserService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class AssessmentDraftServiceTest {

	private final AssessmentDraftRepository repository = mock(AssessmentDraftRepository.class);
	private final ShowUserService showUserService = mock(ShowUserService.class);
	private final AssessmentDraftService service = new AssessmentDraftService(repository, showUserService);

	@BeforeEach
	void login() {
		User user = mock(User.class);
		when(user.getId()).thenReturn(7L);
		when(showUserService.current()).thenReturn(user);
	}

	@Test
	void updatesOwnDraft() {
		AssessmentDraft draft = new AssessmentDraft();
		when(repository.findByIdAndCreatedById(1L, 7L)).thenReturn(Optional.of(draft));
		when(repository.saveAndFlush(draft)).thenReturn(draft);

		assertEquals("Inicial", service.update(1L, new AssessmentDraftRequest(" Inicial ", 3L, "{}")).name());
		assertEquals(3L, draft.getStudentId());
	}

	@Test
	void refusesDraftFromAnotherUser() {
		when(repository.findByIdAndCreatedById(1L, 7L)).thenReturn(Optional.empty());

		assertThrows(NotFoundException.class, () -> service.update(1L, new AssessmentDraftRequest(null, null, "{}")));
		assertThrows(NotFoundException.class, () -> service.delete(1L));
		verify(repository, never()).saveAndFlush(any());
	}
}
