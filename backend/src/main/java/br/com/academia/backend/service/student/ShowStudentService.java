package br.com.academia.backend.service.student;

import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowStudentService {

	private final StudentRepository studentRepository;

	public ShowStudentService(StudentRepository studentRepository) {
		this.studentRepository = studentRepository;
	}

	@Transactional(readOnly = true)
	public StudentResponse run(Long id) {
		return StudentResponse.from(find(id));
	}

	public Student find(Long id) {
		return studentRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Student", id));
	}
}
