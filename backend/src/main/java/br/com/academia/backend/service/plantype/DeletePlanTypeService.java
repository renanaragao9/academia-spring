package br.com.academia.backend.service.plantype;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeletePlanTypeService {

	private final ShowPlanTypeService showPlanTypeService;

	public DeletePlanTypeService(ShowPlanTypeService showPlanTypeService) {
		this.showPlanTypeService = showPlanTypeService;
	}

	@Transactional
	public void run(Long id) {
		showPlanTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
