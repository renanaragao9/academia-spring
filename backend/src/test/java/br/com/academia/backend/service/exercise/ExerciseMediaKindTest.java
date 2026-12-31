package br.com.academia.backend.service.exercise;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ExerciseMediaKindTest {

	@Test
	void keepsStaticPathsAndRoutesStoredKeysThroughTheApi() {
		assertNull(ExerciseMediaKind.GIF.url(1L, null));
		assertEquals("/exercises/gifs/a.gif", ExerciseMediaKind.GIF.url(1L, "/exercises/gifs/a.gif"));
		assertTrue(ExerciseMediaKind.IMAGE.url(1L, "academia/exercises/1/a.png").startsWith("/bff/exercises/1/image?v="));
	}
}
