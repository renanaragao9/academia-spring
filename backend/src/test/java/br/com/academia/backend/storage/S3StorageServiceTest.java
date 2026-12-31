package br.com.academia.backend.storage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;

import org.junit.jupiter.api.Test;
import software.amazon.awssdk.services.s3.S3Client;

class S3StorageServiceTest {

	@Test
	void prefixesKeyWithDefaultFolder() {
		S3StorageService storage = new S3StorageService(mock(S3Client.class), "bucket", "/academia/");

		assertEquals("academia/exercises/a.gif", storage.upload("/exercises/a.gif", new byte[0], "image/gif"));
	}
}
