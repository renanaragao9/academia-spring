package br.com.academia.backend.service.student;

import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.repository.StudentTokenRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResetStudentPasswordService {

	private static final Logger LOG = LoggerFactory.getLogger(ResetStudentPasswordService.class);

	private final StudentRepository studentRepository;

	private final ShowStudentService showStudentService;

	private final PasswordEncoder passwordEncoder;

	private final StudentTokenRepository studentTokenRepository;

	private final StudentPasswordMailer studentPasswordMailer;

	public ResetStudentPasswordService(
			StudentRepository studentRepository,
			ShowStudentService showStudentService,
			PasswordEncoder passwordEncoder,
			StudentTokenRepository studentTokenRepository,
			StudentPasswordMailer studentPasswordMailer
		) {
			this.studentRepository = studentRepository;
			this.showStudentService = showStudentService;
			this.passwordEncoder = passwordEncoder;
			this.studentTokenRepository = studentTokenRepository;
			this.studentPasswordMailer = studentPasswordMailer;
		}

	@Transactional
	public void run(Long id) {
		Student student = showStudentService.find(id);
		if (student.getEmail() == null || student.getEmail().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cadastre um e-mail para este aluno antes de redefinir a senha.");
		}

		String password = TemporaryPassword.generate();
		student.setPassword(passwordEncoder.encode(password));
		studentRepository.saveAndFlush(student);
		studentTokenRepository.deleteByStudentId(id);

		try {
			studentPasswordMailer.send(student, password);
		}
		catch (MailException exception) {
			LOG.warn("Não foi possível enviar a senha temporária do aluno {}", id, exception);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível enviar o e-mail. A senha atual do aluno continua valendo.");
		}
	}
}
