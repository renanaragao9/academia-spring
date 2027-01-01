package br.com.academia.backend.service.student;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;

import org.junit.jupiter.api.Test;

class NextStudentCodeServiceTest {

	private final StudentRepository repository = mock(StudentRepository.class);

	private final NextStudentCodeService service = new NextStudentCodeService(repository);

	@Test
	void generatesRandomSixDigitCodes() {
		Set<String> codes = new HashSet<>();
		for (int i = 0; i < 50; i++) {
			codes.add(service.run());
		}

		assertTrue(codes.stream().allMatch(code -> code.matches("[1-9]\\d{5}")));
		assertTrue(codes.size() > 40);
	}

	@Test
	void triesAgainWhenTheCodeIsTakenInTheSameCompany() {
		Student other = mock(Student.class);
		when(repository.findByCodeIgnoreCase(anyString())).thenReturn(List.of(other)).thenReturn(List.of());

		service.run();

		verify(repository, times(2)).findByCodeIgnoreCase(anyString());
	}

	@Test
	void acceptsACodeUsedByAnotherCompany() {
		Company company = mock(Company.class);
		when(company.getId()).thenReturn(2L);
		Student other = mock(Student.class);
		when(other.getCompany()).thenReturn(company);
		when(repository.findByCodeIgnoreCase(anyString())).thenReturn(List.of(other));

		service.run();

		verify(repository, times(1)).findByCodeIgnoreCase(anyString());
	}
}
