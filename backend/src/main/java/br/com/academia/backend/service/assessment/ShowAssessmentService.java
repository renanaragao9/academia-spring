package br.com.academia.backend.service.assessment;

import br.com.academia.backend.dto.resources.AssessmentResponse;
import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.AssessmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowAssessmentService {

	private final AssessmentRepository assessmentRepository;

	public ShowAssessmentService(AssessmentRepository assessmentRepository) {
		this.assessmentRepository = assessmentRepository;
	}

	@Transactional(readOnly = true)
	public AssessmentResponse run(Long id) {
		return AssessmentResponse.from(find(id));
	}

	public Assessment find(Long id) {
		return assessmentRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Assessment", id));
	}
}
