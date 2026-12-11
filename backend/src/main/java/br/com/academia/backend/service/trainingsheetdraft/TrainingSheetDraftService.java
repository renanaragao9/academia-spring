package br.com.academia.backend.service.trainingsheetdraft;

import java.util.List;

import br.com.academia.backend.dto.requests.TrainingSheetDraftRequest;
import br.com.academia.backend.dto.resources.TrainingSheetDraftResponse;
import br.com.academia.backend.entity.TrainingSheetDraft;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingSheetDraftRepository;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrainingSheetDraftService {

	private final TrainingSheetDraftRepository repository;

	private final ShowUserService showUserService;

	public TrainingSheetDraftService(TrainingSheetDraftRepository repository, ShowUserService showUserService) {
		this.repository = repository;
		this.showUserService = showUserService;
	}

	@Transactional(readOnly = true)
	public List<TrainingSheetDraftResponse> index() {
		return repository.findByCreatedByIdOrderByUpdatedAtDesc(showUserService.current().getId()).stream().map(TrainingSheetDraftResponse::from).toList();
	}

	@Transactional(readOnly = true)
	public TrainingSheetDraftResponse show(Long id) {
		return TrainingSheetDraftResponse.from(find(id));
	}

	@Transactional
	public TrainingSheetDraftResponse store(TrainingSheetDraftRequest request) {
		TrainingSheetDraft draft = new TrainingSheetDraft();
		draft.setCreatedBy(showUserService.current());
		fill(draft, request);

		return TrainingSheetDraftResponse.from(repository.saveAndFlush(draft));
	}

	@Transactional
	public TrainingSheetDraftResponse update(Long id, TrainingSheetDraftRequest request) {
		TrainingSheetDraft draft = find(id);
		fill(draft, request);

		return TrainingSheetDraftResponse.from(repository.saveAndFlush(draft));
	}

	@Transactional
	public void delete(Long id) {
		repository.delete(find(id));
	}

	private TrainingSheetDraft find(Long id) {
		return repository.findByIdAndCreatedById(id, showUserService.current().getId())
				.orElseThrow(() -> new NotFoundException("TrainingSheetDraft", id));
	}

	private static void fill(TrainingSheetDraft draft, TrainingSheetDraftRequest request) {
		draft.setName(request.name() == null || request.name().isBlank() ? null : request.name().trim());
		draft.setStudentId(request.studentId());
		draft.setPayload(request.payload());
	}
}
