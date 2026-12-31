package br.com.academia.backend.service.trainingsheettemplate;

import java.util.List;
import java.util.Objects;

import br.com.academia.backend.dto.requests.TrainingSheetTemplateRequest;
import br.com.academia.backend.dto.resources.TrainingSheetTemplateResponse;
import br.com.academia.backend.entity.TrainingSheetTemplate;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.TrainingSheetTemplateRepository;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TrainingSheetTemplateService {

	private final TrainingSheetTemplateRepository repository;

	private final ShowUserService showUserService;

	public TrainingSheetTemplateService(TrainingSheetTemplateRepository repository, ShowUserService showUserService) {
		this.repository = repository;
		this.showUserService = showUserService;
	}

	@Transactional(readOnly = true)
	public List<TrainingSheetTemplateResponse> index() {
		return repository.findAllByOrderByNameAsc().stream().map(TrainingSheetTemplateResponse::from).toList();
	}

	@Transactional
	public TrainingSheetTemplateResponse store(TrainingSheetTemplateRequest request) {
		String name = request.name().trim();
		ensureUniqueName(name, null);

		TrainingSheetTemplate template = new TrainingSheetTemplate();
		template.setName(name);
		template.setPayload(request.payload());
		template.setCreatedBy(showUserService.current());

		return TrainingSheetTemplateResponse.from(repository.saveAndFlush(template));
	}

	@Transactional
	public TrainingSheetTemplateResponse update(Long id, TrainingSheetTemplateRequest request) {
		TrainingSheetTemplate template = findOwned(id);
		String name = request.name().trim();
		ensureUniqueName(name, id);
		template.setName(name);
		template.setPayload(request.payload());

		return TrainingSheetTemplateResponse.from(repository.saveAndFlush(template));
	}

	@Transactional
	public void delete(Long id) {
		repository.delete(findOwned(id));
	}

	private void ensureUniqueName(String name, Long ignoreId) {
		boolean taken = repository.findByNameIgnoreCase(name).stream().anyMatch(other -> ignoreId == null || !ignoreId.equals(other.getId()));
		if (taken) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um modelo com esse nome.");
		}
	}

	private TrainingSheetTemplate findOwned(Long id) {
		TrainingSheetTemplate template = repository.findById(id)
				.orElseThrow(() -> new NotFoundException("TrainingSheetTemplate", id));
		CurrentUser.restricted().ifPresent(user -> {
			if (!Objects.equals(template.tenantCompanyId(), user.companyId())) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar este modelo.");
			}
		});

		return template;
	}
}
