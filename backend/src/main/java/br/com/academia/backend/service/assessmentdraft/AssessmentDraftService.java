package br.com.academia.backend.service.assessmentdraft;

import java.util.List;

import br.com.academia.backend.dto.requests.AssessmentDraftRequest;
import br.com.academia.backend.dto.resources.AssessmentDraftResponse;
import br.com.academia.backend.entity.AssessmentDraft;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.AssessmentDraftRepository;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AssessmentDraftService {

	private final AssessmentDraftRepository repository;

	private final ShowUserService showUserService;

	public AssessmentDraftService(AssessmentDraftRepository repository, ShowUserService showUserService) {
		this.repository = repository;
		this.showUserService = showUserService;
	}

	@Transactional(readOnly = true)
	public List<AssessmentDraftResponse> index() {
		return repository.findByCreatedByIdOrderByUpdatedAtDesc(showUserService.current().getId()).stream().map(AssessmentDraftResponse::from).toList();
	}

	@Transactional(readOnly = true)
	public AssessmentDraftResponse show(Long id) {
		return AssessmentDraftResponse.from(find(id));
	}

	@Transactional
	public AssessmentDraftResponse store(AssessmentDraftRequest request) {
		AssessmentDraft draft = new AssessmentDraft();
		draft.setCreatedBy(showUserService.current());
		fill(draft, request);

		return AssessmentDraftResponse.from(repository.saveAndFlush(draft));
	}

	@Transactional
	public AssessmentDraftResponse update(Long id, AssessmentDraftRequest request) {
		AssessmentDraft draft = find(id);
		fill(draft, request);

		return AssessmentDraftResponse.from(repository.saveAndFlush(draft));
	}

	@Transactional
	public void delete(Long id) {
		repository.delete(find(id));
	}

	private AssessmentDraft find(Long id) {
		return repository.findByIdAndCreatedById(id, showUserService.current().getId())
				.orElseThrow(() -> new NotFoundException("AssessmentDraft", id));
	}

	private static void fill(AssessmentDraft draft, AssessmentDraftRequest request) {
		draft.setName(request.name() == null || request.name().isBlank() ? null : request.name().trim());
		draft.setStudentId(request.studentId());
		draft.setPayload(request.payload());
	}
}
