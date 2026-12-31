package br.com.academia.backend.service.student;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;

import org.junit.jupiter.api.Test;

class NextStudentCodeServiceTest {

	@Test
	void continuesFromTheHighestCodeAndIgnoresOtherFormats() {
		assertEquals("AL001", NextStudentCodeService.next(List.of()));
		assertEquals("AL011", NextStudentCodeService.next(List.of("AL002", "al010", "0099", "VIP")));
		assertEquals("AL1000", NextStudentCodeService.next(List.of("AL999")));
	}
}
