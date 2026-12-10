package br.com.academia.backend.service.student;

import java.util.List;

import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexStudentService {

	private final StudentRepository studentRepository;

	public IndexStudentService(StudentRepository studentRepository) {
		this.studentRepository = studentRepository;
	}

	@Transactional(readOnly = true)
	public List<StudentResponse> run() {
		return studentRepository.findAll().stream().map(StudentResponse::from).toList();
	}
}
