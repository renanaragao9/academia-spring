package br.com.academia.backend.service.plantype;

import java.util.List;

import br.com.academia.backend.dto.resources.PlanTypeResponse;
import br.com.academia.backend.repository.PlanTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexPlanTypeService {

	private final PlanTypeRepository planTypeRepository;

	public IndexPlanTypeService(PlanTypeRepository planTypeRepository) {
		this.planTypeRepository = planTypeRepository;
	}

	@Transactional(readOnly = true)
	public List<PlanTypeResponse> run() {
		return planTypeRepository.findAll().stream().map(PlanTypeResponse::from).toList();
	}
}
