package br.com.academia.backend.service.exercise;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.repository.ExerciseRepository;
import br.com.academia.backend.storage.S3StorageService;
import br.com.academia.backend.tenant.TenantEntityListener;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

class ExerciseMediaServiceTest {

	@Test
	void refusesBeforeSendingAnythingToStorage() {
		ShowExerciseService show = mock(ShowExerciseService.class);
		S3StorageService storage = mock(S3StorageService.class);
		TenantEntityListener tenant = mock(TenantEntityListener.class);
		Exercise exercise = new Exercise();
		when(show.find(1L)).thenReturn(exercise);
		doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN)).when(tenant).checkWrite(exercise);

		ExerciseMediaService service = new ExerciseMediaService(show, mock(ExerciseRepository.class), storage, tenant);

		assertThrows(ResponseStatusException.class,
				() -> service.upload(1L, ExerciseMediaKind.GIF, mock(MultipartFile.class)));
		verifyNoInteractions(storage);
	}
}
