package br.com.academia.backend.service.student;

import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.dto.requests.StudentRequest;
import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.repository.StudentTokenRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateStudentService {

	private final StudentRepository studentRepository;

	private final ShowStudentService showStudentService;

	private final ShowCompanyService showCompanyService;

	private final ShowUserService showUserService;

	private final PasswordEncoder passwordEncoder;

	private final StudentTokenRepository studentTokenRepository;

	public UpdateStudentService(
			StudentRepository studentRepository,
			ShowStudentService showStudentService,
			ShowCompanyService showCompanyService,
			ShowUserService showUserService,
			PasswordEncoder passwordEncoder,
			StudentTokenRepository studentTokenRepository
		) {
			this.studentRepository = studentRepository;
			this.showStudentService = showStudentService;
			this.showCompanyService = showCompanyService;
			this.showUserService = showUserService;
			this.passwordEncoder = passwordEncoder;
			this.studentTokenRepository = studentTokenRepository;
		}

	@Transactional
	public StudentResponse run(Long id, StudentRequest studentRequest) {
		Student student = showStudentService.find(id);
		Company company = studentRequest.companyId() == null ? null : showCompanyService.find(studentRequest.companyId());
		User responsible = studentRequest.responsibleId() == null ? null : showUserService.find(studentRequest.responsibleId());

		ensureUniqueCode(studentRepository, studentRequest.code(), student.getCompany() == null ? null : student.getCompany().getId(), id);
		ensureUniqueEmail(studentRepository, studentRequest.email(), student.getCompany() == null ? null : student.getCompany().getId(), id);
		fill(student, studentRequest, company, responsible);
		if (studentRequest.password() != null && !studentRequest.password().isBlank()) {
			student.setPassword(passwordEncoder.encode(studentRequest.password()));
			studentTokenRepository.deleteByStudentId(id);
		}

		return StudentResponse.from(studentRepository.saveAndFlush(student));
	}

	static boolean isCodeTaken(StudentRepository studentRepository, String code, Long companyId, Long ignoreId) {
		return studentRepository.findByCodeIgnoreCase(code).stream()
				.anyMatch(other -> !other.getId().equals(ignoreId)
						&& Objects.equals(other.getCompany() == null ? null : other.getCompany().getId(), companyId));
	}

	static void ensureUniqueCode(StudentRepository studentRepository, String code, Long companyId, Long ignoreId) {
		if (isCodeTaken(studentRepository, code, companyId, ignoreId)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um aluno com esse código.");
		}
	}

	static void ensureUniqueEmail(StudentRepository studentRepository, String email, Long companyId, Long ignoreId) {
		if (email == null || email.isBlank()) {
			return;
		}
		boolean taken = studentRepository.findByEmailIgnoreCase(email.trim()).stream()
				.anyMatch(other -> !other.getId().equals(ignoreId)
						&& Objects.equals(other.getCompany() == null ? null : other.getCompany().getId(), companyId));
		if (taken) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um aluno com esse e-mail.");
		}
	}

	static void fill(Student student, StudentRequest studentRequest, Company company, User responsible) {
		student.setName(studentRequest.name());
		student.setCode(studentRequest.code());
		student.setEmail(studentRequest.email());
		student.setPhone(studentRequest.phone());
		student.setEmergencyContactName(studentRequest.emergencyContactName());
		student.setEmergencyContactPhone(studentRequest.emergencyContactPhone());
		student.setGender(studentRequest.gender());
		student.setGoal(studentRequest.goal());
		if (studentRequest.color() != null) {
			student.setColor(studentRequest.color());
		}

		if (studentRequest.status() != null) {
			student.setStatus(studentRequest.status());
		}

		student.setBirthDate(studentRequest.birthDate());
		student.setEntryDate(studentRequest.entryDate());
		student.setWeight(studentRequest.weight());
		student.setHeight(studentRequest.height());

		if (studentRequest.isActive() != null) {
			student.setActive(studentRequest.isActive());
		}

		if (responsible != null) {
			student.setResponsible(responsible);
		}
		if (company != null) {
			student.setCompany(company);
		}
	}
}
