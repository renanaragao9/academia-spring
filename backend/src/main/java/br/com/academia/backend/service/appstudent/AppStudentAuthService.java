package br.com.academia.backend.service.appstudent;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import br.com.academia.backend.dto.requests.AppStudentLoginRequest;
import br.com.academia.backend.dto.requests.PasswordRequest;
import br.com.academia.backend.dto.resources.AppStudentLoginResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.StudentToken;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.repository.StudentTokenRepository;
import br.com.academia.backend.service.auth.AuthTokenService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AppStudentAuthService {

	static final long VALIDITY_DAYS = 30;

	private final StudentRepository studentRepository;

	private final StudentTokenRepository studentTokenRepository;

	private final PasswordEncoder passwordEncoder;

	public AppStudentAuthService(
			StudentRepository studentRepository,
			StudentTokenRepository studentTokenRepository,
			PasswordEncoder passwordEncoder
	) {
		this.studentRepository = studentRepository;
		this.studentTokenRepository = studentTokenRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional
	public AppStudentLoginResponse login(AppStudentLoginRequest request) {
		List<Student> matches = studentRepository.findByEmailIgnoreCase(request.email().trim()).stream()
				.filter(student -> student.getCompany() != null)
				.filter(student -> request.companyId() == null || request.companyId().equals(student.getCompany().getId()))
				.filter(student -> passwordEncoder.matches(request.password(), student.getPassword()))
				.toList();
		if (matches.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos.");
		}

		List<Student> allowed = matches.stream().filter(AppStudentAuthService::isAllowed).toList();
		if (allowed.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Seu cadastro está inativo. Procure a recepção.");
		}
		if (allowed.size() > 1) {
			return new AppStudentLoginResponse(null, allowed.stream()
					.map(student -> new AppStudentLoginResponse.Company(student.getCompany().getId(), student.getCompany().getName()))
					.toList());
		}

		return new AppStudentLoginResponse(issue(allowed.get(0)), List.of());
	}

	public void logout(String token) {
		if (token != null && !token.isBlank()) {
			studentTokenRepository.deleteByTokenHash(AuthTokenService.hash(token));
		}
	}

	public Student require(String token) {
		return (token == null || token.isBlank() ? Optional.<StudentToken>empty() : studentTokenRepository.findByTokenHash(AuthTokenService.hash(token)))
				.filter(found -> found.getExpiresAt().isAfter(LocalDateTime.now()))
				.map(StudentToken::getStudent)
				.filter(AppStudentAuthService::isAllowed)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Entre de novo para continuar."));
	}

	@Transactional
	public void changePassword(String token, PasswordRequest request) {
		Student student = require(token);
		if (!passwordEncoder.matches(request.currentPassword(), student.getPassword())) {
			throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "A senha atual não confere.");
		}
		if (passwordEncoder.matches(request.newPassword(), student.getPassword())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "A nova senha deve ser diferente da atual.");
		}

		student.setPassword(passwordEncoder.encode(request.newPassword()));
		studentTokenRepository.deleteByStudentIdAndTokenHashNot(student.getId(), AuthTokenService.hash(token));
	}

	private String issue(Student student) {
		LocalDateTime now = LocalDateTime.now();
		studentTokenRepository.deleteByStudentIdAndExpiresAtBefore(student.getId(), now);
		String token = AuthTokenService.generate();
		StudentToken studentToken = new StudentToken();
		studentToken.setTokenHash(AuthTokenService.hash(token));
		studentToken.setStudent(student);
		studentToken.setExpiresAt(now.plusDays(VALIDITY_DAYS));
		studentTokenRepository.save(studentToken);
		student.setLastAccessAt(now);

		return token;
	}

	static boolean isAllowed(Student student) {
		String companyStatus = student.getCompany().getStatus();

		return student.isActive() && (companyStatus == null || "active".equals(companyStatus));
	}
}
