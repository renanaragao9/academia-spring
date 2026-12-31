package br.com.academia.backend.service.trainingsheettemplate;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import br.com.academia.backend.dto.requests.TrainingSheetTemplateRequest;
import br.com.academia.backend.entity.TrainingSheetTemplate;
import br.com.academia.backend.repository.TrainingSheetTemplateRepository;
import br.com.academia.backend.service.user.ShowUserService;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class TrainingSheetTemplateServiceTest {

	@Test
	void refusesRepeatedNames() {
		TrainingSheetTemplateRepository repository = mock(TrainingSheetTemplateRepository.class);
		when(repository.findByNameIgnoreCase("ABC")).thenReturn(List.of(new TrainingSheetTemplate()));
		TrainingSheetTemplateService service = new TrainingSheetTemplateService(repository, mock(ShowUserService.class));

		assertThrows(ResponseStatusException.class, () -> service.store(new TrainingSheetTemplateRequest(" ABC ", "{}")));
		verify(repository, never()).saveAndFlush(any());
	}
}
