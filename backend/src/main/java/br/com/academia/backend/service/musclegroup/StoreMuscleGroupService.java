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
public class StoreMuscleGroupService {

	private final MuscleGroupRepository muscleGroupRepository;

	private final ShowCompanyService showCompanyService;

	public StoreMuscleGroupService(
			MuscleGroupRepository muscleGroupRepository,
			ShowCompanyService showCompanyService
		) {
			this.muscleGroupRepository = muscleGroupRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public MuscleGroupResponse run(MuscleGroupRequest muscleGroupRequest) {
		Company company = muscleGroupRequest.companyId() == null ? null : showCompanyService.find(muscleGroupRequest.companyId());

		MuscleGroup muscleGroup = new MuscleGroup();
		UpdateMuscleGroupService.fill(muscleGroup, muscleGroupRequest, company);

		return MuscleGroupResponse.from(muscleGroupRepository.saveAndFlush(muscleGroup));
	}
}
