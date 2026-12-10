package br.com.academia.backend.service.student;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteStudentService {

	private final ShowStudentService showStudentService;

	public DeleteStudentService(ShowStudentService showStudentService) {
		this.showStudentService = showStudentService;
	}

	@Transactional
	public void run(Long id) {
		showStudentService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
