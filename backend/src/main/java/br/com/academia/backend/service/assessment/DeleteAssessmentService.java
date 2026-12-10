package br.com.academia.backend.service.assessment;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteAssessmentService {

	private final ShowAssessmentService showAssessmentService;

	public DeleteAssessmentService(ShowAssessmentService showAssessmentService) {
		this.showAssessmentService = showAssessmentService;
	}

	@Transactional
	public void run(Long id) {
		showAssessmentService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
