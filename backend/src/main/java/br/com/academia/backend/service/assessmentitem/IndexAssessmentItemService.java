package br.com.academia.backend.service.assessmentitem;

import java.util.List;

import br.com.academia.backend.dto.resources.AssessmentItemResponse;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.repository.AssessmentItemRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexAssessmentItemService {

	private final AssessmentItemRepository assessmentItemRepository;

	public IndexAssessmentItemService(AssessmentItemRepository assessmentItemRepository) {
		this.assessmentItemRepository = assessmentItemRepository;
	}

	@Transactional(readOnly = true)
	public List<AssessmentItemResponse> run(Long assessmentId) {
		List<AssessmentItem> assessmentItems = assessmentId == null
				? assessmentItemRepository.findAll()
				: assessmentItemRepository.findByAssessmentId(assessmentId);

		return assessmentItems.stream().map(AssessmentItemResponse::from).toList();
	}
}
