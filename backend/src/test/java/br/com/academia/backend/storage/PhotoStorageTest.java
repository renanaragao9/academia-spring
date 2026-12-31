package br.com.academia.backend.storage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.matches;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.academia.backend.exception.NotFoundException;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

class PhotoStorageTest {

	private static final byte[] PNG = { (byte) 0x89, 'P', 'N', 'G' };

	private final S3StorageService s3 = mock(S3StorageService.class);

	private final PhotoStorage photos = new PhotoStorage(s3);

	@Test
	void storesOnlyImagesInTheOwnerFolder() {
		when(s3.upload(matches("users/7/.+\\.png"), eq(PNG), eq("image/png"))).thenReturn("academia/users/7/a.png");

		assertEquals("academia/users/7/a.png", photos.upload("users", 7L, new MockMultipartFile("file", PNG)));
		assertThrows(ResponseStatusException.class, () -> photos.upload("users", 7L, new MockMultipartFile("file", "texto".getBytes())));
	}

	@Test
	void ignoresFilesFromAnotherOwner() {
		assertThrows(NotFoundException.class, () -> photos.download("users", 7L, "academia/users/8/a.png"));
		photos.remove("users", 7L, "academia/users/8/a.png");
		photos.remove("users", 7L, null);

		verify(s3, never()).delete(any());
	}
}
