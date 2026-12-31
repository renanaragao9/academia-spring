package br.com.academia.backend.service.student;

import br.com.academia.backend.dto.resources.StudentHealthResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentHealthService {

	private final ShowStudentService showStudentService;

	private final StudentRepository studentRepository;

	public StudentHealthService(ShowStudentService showStudentService, StudentRepository studentRepository) {
		this.showStudentService = showStudentService;
		this.studentRepository = studentRepository;
	}

	@Transactional(readOnly = true)
	public StudentHealthResponse show(Long id) {
		require("student-health.view");

		return new StudentHealthResponse(showStudentService.find(id).getHealthRestrictions());
	}

	@Transactional
	public StudentHealthResponse update(Long id, String restrictions) {
		require("student-health.update");

		Student student = showStudentService.find(id);
		student.setHealthRestrictions(restrictions == null || restrictions.isBlank() ? null : restrictions.trim());
		studentRepository.saveAndFlush(student);

		return new StudentHealthResponse(student.getHealthRestrictions());
	}

	private static void require(String permission) {
		boolean denied = CurrentUser.restricted()
				.map(user -> !user.permissions().contains(permission))
				.orElse(false);
		if (denied) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para os dados de saúde do aluno.");
		}
	}
}
