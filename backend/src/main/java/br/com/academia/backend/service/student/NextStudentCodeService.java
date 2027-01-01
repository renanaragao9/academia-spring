package br.com.academia.backend.service.student;

import java.security.SecureRandom;

import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NextStudentCodeService {

	private static final int LOWEST = 100_000;

	private static final int HIGHEST = 999_999;

	private static final SecureRandom RANDOM = new SecureRandom();

	private final StudentRepository studentRepository;

	public NextStudentCodeService(StudentRepository studentRepository) {
		this.studentRepository = studentRepository;
	}

	@Transactional(readOnly = true)
	public String run() {
		Long companyId = CurrentUser.get().map(AuthenticatedUser::companyId).orElse(null);
		String code;

		do {
			code = String.valueOf(RANDOM.nextInt(LOWEST, HIGHEST + 1));
		} while (UpdateStudentService.isCodeTaken(studentRepository, code, companyId, null));

		return code;
	}
}
