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
public class UpdatePlanTypeService {

	private final PlanTypeRepository planTypeRepository;

	private final ShowPlanTypeService showPlanTypeService;

	private final ShowCompanyService showCompanyService;

	public UpdatePlanTypeService(
			PlanTypeRepository planTypeRepository,
			ShowPlanTypeService showPlanTypeService,
			ShowCompanyService showCompanyService
		) {
			this.planTypeRepository = planTypeRepository;
			this.showPlanTypeService = showPlanTypeService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public PlanTypeResponse run(Long id, PlanTypeRequest planTypeRequest) {
		PlanType planType = showPlanTypeService.find(id);
		Company company = planTypeRequest.companyId() == null ? null : showCompanyService.find(planTypeRequest.companyId());

		fill(planType, planTypeRequest, company);

		return PlanTypeResponse.from(planTypeRepository.saveAndFlush(planType));
	}

	static void fill(PlanType planType, PlanTypeRequest planTypeRequest, Company company) {
		planType.setName(planTypeRequest.name());
		planType.setDescription(planTypeRequest.description());
		planType.setAmountBase(planTypeRequest.amountBase());
		planType.setPeriodDays(planTypeRequest.periodDays());

		if (planTypeRequest.isActive() != null) {
			planType.setActive(planTypeRequest.isActive());
		}

		if (company != null) {
			planType.setCompany(company);
		}
	}
}
