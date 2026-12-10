package br.com.academia.backend.service.assessmentitem;

import br.com.academia.backend.dto.resources.AssessmentItemResponse;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.AssessmentItemRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowAssessmentItemService {

	private final AssessmentItemRepository assessmentItemRepository;

	public ShowAssessmentItemService(AssessmentItemRepository assessmentItemRepository) {
		this.assessmentItemRepository = assessmentItemRepository;
	}

	@Transactional(readOnly = true)
	public AssessmentItemResponse run(Long id) {
		return AssessmentItemResponse.from(find(id));
	}

	public AssessmentItem find(Long id) {
		return assessmentItemRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("AssessmentItem", id));
	}
}
