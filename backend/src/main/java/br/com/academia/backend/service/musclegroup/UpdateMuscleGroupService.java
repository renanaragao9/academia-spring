package br.com.academia.backend.service.musclegroup;

import br.com.academia.backend.dto.requests.MuscleGroupRequest;
import br.com.academia.backend.dto.resources.MuscleGroupResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.MuscleGroup;
import br.com.academia.backend.repository.MuscleGroupRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateMuscleGroupService {

	private final MuscleGroupRepository muscleGroupRepository;

	private final ShowMuscleGroupService showMuscleGroupService;

	private final ShowCompanyService showCompanyService;

	public UpdateMuscleGroupService(
			MuscleGroupRepository muscleGroupRepository,
			ShowMuscleGroupService showMuscleGroupService,
			ShowCompanyService showCompanyService
		) {
			this.muscleGroupRepository = muscleGroupRepository;
			this.showMuscleGroupService = showMuscleGroupService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public MuscleGroupResponse run(Long id, MuscleGroupRequest muscleGroupRequest) {
		MuscleGroup muscleGroup = showMuscleGroupService.find(id);
		Company company = muscleGroupRequest.companyId() == null ? null : showCompanyService.find(muscleGroupRequest.companyId());

		fill(muscleGroup, muscleGroupRequest, company);

		return MuscleGroupResponse.from(muscleGroupRepository.saveAndFlush(muscleGroup));
	}

	static void fill(MuscleGroup muscleGroup, MuscleGroupRequest muscleGroupRequest, Company company) {
		muscleGroup.setName(muscleGroupRequest.name());
		muscleGroup.setDescription(muscleGroupRequest.description());

		if (muscleGroupRequest.isActive() != null) {
			muscleGroup.setActive(muscleGroupRequest.isActive());
		}

		if (company != null) {
			muscleGroup.setCompany(company);
		}
	}
}
