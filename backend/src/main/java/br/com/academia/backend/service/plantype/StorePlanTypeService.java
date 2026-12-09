package br.com.academia.backend.service.plantype;

import br.com.academia.backend.dto.requests.PlanTypeRequest;
import br.com.academia.backend.dto.resources.PlanTypeResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.repository.PlanTypeRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StorePlanTypeService {

	private final PlanTypeRepository planTypeRepository;

	private final ShowCompanyService showCompanyService;

	public StorePlanTypeService(
			PlanTypeRepository planTypeRepository,
			ShowCompanyService showCompanyService
		) {
			this.planTypeRepository = planTypeRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public PlanTypeResponse run(PlanTypeRequest planTypeRequest) {
		Company company = planTypeRequest.companyId() == null ? null : showCompanyService.find(planTypeRequest.companyId());

		PlanType planType = new PlanType();
		UpdatePlanTypeService.fill(planType, planTypeRequest, company);

		return PlanTypeResponse.from(planTypeRepository.saveAndFlush(planType));
	}
}
