package br.com.academia.backend.service.plantype;

import br.com.academia.backend.dto.resources.PlanTypeResponse;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.PlanTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowPlanTypeService {

	private final PlanTypeRepository planTypeRepository;

	public ShowPlanTypeService(PlanTypeRepository planTypeRepository) {
		this.planTypeRepository = planTypeRepository;
	}

	@Transactional(readOnly = true)
	public PlanTypeResponse run(Long id) {
		return PlanTypeResponse.from(find(id));
	}

	public PlanType find(Long id) {
		return planTypeRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("PlanType", id));
	}
}
