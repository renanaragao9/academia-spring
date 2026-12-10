package br.com.academia.backend.service.assessment;

import java.util.List;

import br.com.academia.backend.dto.resources.FullAssessmentResponse;
import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.repository.AssessmentItemRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowFullAssessmentService {

	private final ShowAssessmentService showAssessmentService;

	private final AssessmentItemRepository assessmentItemRepository;

	public ShowFullAssessmentService(
			ShowAssessmentService showAssessmentService,
			AssessmentItemRepository assessmentItemRepository
		) {
			this.showAssessmentService = showAssessmentService;
			this.assessmentItemRepository = assessmentItemRepository;
		}

	@Transactional(readOnly = true)
	public FullAssessmentResponse run(Long id) {
		Assessment assessment = showAssessmentService.find(id);
		List<AssessmentItem> assessmentItems = assessmentItemRepository.findByAssessmentId(id);

		return FullAssessmentResponse.from(assessment, assessmentItems);
	}
}
