package br.com.academia.backend.service.checkin;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import br.com.academia.backend.dto.resources.CheckInResponse;
import br.com.academia.backend.entity.CheckIn;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.CheckInRepository;
import br.com.academia.backend.service.student.ShowStudentService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CheckInService {

	private final CheckInRepository checkInRepository;

	private final ShowStudentService showStudentService;

	public CheckInService(CheckInRepository checkInRepository, ShowStudentService showStudentService) {
		this.checkInRepository = checkInRepository;
		this.showStudentService = showStudentService;
	}

	@Transactional(readOnly = true)
	public List<CheckInResponse> index(Long studentId) {
		showStudentService.find(studentId);

		return checkInRepository.findTop60ByStudentIdOrderByCreatedAtDesc(studentId).stream().map(CheckInResponse::from).toList();
	}

	@Transactional
	public CheckInResponse store(Long studentId) {
		Student student = showStudentService.find(studentId);
		if (!student.isActive()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Aluno inativo não pode fazer check-in.");
		}
		LocalDateTime now = LocalDateTime.now();
		if (student.getLastCheckInAt() != null && student.getLastCheckInAt().toLocalDate().equals(LocalDate.now())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "O check-in de hoje já foi registrado.");
		}

		CheckIn checkIn = new CheckIn();
		checkIn.setStudent(student);
		checkIn.setCompany(student.getCompany());
		checkIn.setCreatedAt(now);
		student.setLastCheckInAt(now);

		return CheckInResponse.from(checkInRepository.save(checkIn));
	}

	@Transactional
	public void delete(Long id) {
		CheckIn checkIn = checkInRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("CheckIn", id));
		Student student = checkIn.getStudent();

		checkInRepository.delete(checkIn);
		checkInRepository.flush();
		student.setLastCheckInAt(checkInRepository.findFirstByStudentIdOrderByCreatedAtDesc(student.getId())
				.map(CheckIn::getCreatedAt)
				.orElse(null));
	}
}
