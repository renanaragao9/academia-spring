package br.com.academia.backend.service.student;

import java.util.List;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NextStudentCodeService {

	private static final Pattern CODE = Pattern.compile("AL(\\d{1,9})", Pattern.CASE_INSENSITIVE);

	private final StudentRepository studentRepository;

	public NextStudentCodeService(StudentRepository studentRepository) {
		this.studentRepository = studentRepository;
	}

	@Transactional(readOnly = true)
	public String run() {
		Long companyId = CurrentUser.get().map(AuthenticatedUser::companyId).orElse(null);
		List<String> codes = studentRepository.findAll().stream()
				.filter(student -> Objects.equals(student.tenantCompanyId(), companyId))
				.map(Student::getCode)
				.toList();

		return next(codes);
	}

	static String next(List<String> codes) {
		int highest = 0;
		for (String code : codes) {
			Matcher matcher = CODE.matcher(code.trim());
			if (matcher.matches()) {
				highest = Math.max(highest, Integer.parseInt(matcher.group(1)));
			}
		}

		return "AL%03d".formatted(highest + 1);
	}
}
