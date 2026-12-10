package br.com.academia.backend.service.assessment;

import java.util.List;

import br.com.academia.backend.dto.resources.AssessmentResponse;
import br.com.academia.backend.repository.AssessmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexAssessmentService {

	private final AssessmentRepository assessmentRepository;

	public IndexAssessmentService(AssessmentRepository assessmentRepository) {
		this.assessmentRepository = assessmentRepository;
	}

	@Transactional(readOnly = true)
	public List<AssessmentResponse> run() {
		return assessmentRepository.findAll().stream().map(AssessmentResponse::from).toList();
	}
}
