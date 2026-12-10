package br.com.academia.backend.service.assessmentitem;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteAssessmentItemService {

	private final ShowAssessmentItemService showAssessmentItemService;

	public DeleteAssessmentItemService(ShowAssessmentItemService showAssessmentItemService) {
		this.showAssessmentItemService = showAssessmentItemService;
	}

	@Transactional
	public void run(Long id) {
		showAssessmentItemService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
