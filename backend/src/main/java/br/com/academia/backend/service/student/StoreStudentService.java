package br.com.academia.backend.service.student;

import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.dto.requests.StudentRequest;
import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreStudentService {

	private final StudentRepository studentRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowUserService showUserService;

	private final PasswordEncoder passwordEncoder;

	private final ApplicationEventPublisher events;

	public StoreStudentService(
			StudentRepository studentRepository,
			ShowCompanyService showCompanyService,
			ShowUserService showUserService,
			PasswordEncoder passwordEncoder,
			ApplicationEventPublisher events
		) {
			this.events = events;
			this.studentRepository = studentRepository;
			this.showCompanyService = showCompanyService;
			this.showUserService = showUserService;
			this.passwordEncoder = passwordEncoder;
		}

	@Transactional
	public StudentResponse run(StudentRequest studentRequest) {
		Company company = studentRequest.companyId() == null ? null : showCompanyService.find(studentRequest.companyId());
		User responsible = studentRequest.responsibleId() == null ? null : showUserService.find(studentRequest.responsibleId());

		Long companyId = company != null ? company.getId() : CurrentUser.get().map(AuthenticatedUser::companyId).orElse(null);
		UpdateStudentService.ensureUniqueCode(studentRepository, studentRequest.code(), companyId, null);
		UpdateStudentService.ensureUniqueEmail(studentRepository, studentRequest.email(), companyId, null);
		Student student = new Student();
		UpdateStudentService.fill(student, studentRequest, company, responsible);
		String password = studentRequest.password() == null || studentRequest.password().isBlank()
				? TemporaryPassword.generate()
				: studentRequest.password();
		student.setPassword(passwordEncoder.encode(password));
		Student saved = studentRepository.saveAndFlush(student);
		events.publishEvent(new StudentRegistered(saved.getName(), saved.getEmail(), saved.getCode(),
				saved.getCompany() == null ? null : saved.getCompany().getName(), password));

		return StudentResponse.from(saved);
	}
}
