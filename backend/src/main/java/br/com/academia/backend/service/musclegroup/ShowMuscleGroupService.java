package br.com.academia.backend.service.musclegroup;

import br.com.academia.backend.dto.resources.MuscleGroupResponse;
import br.com.academia.backend.entity.MuscleGroup;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.MuscleGroupRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowMuscleGroupService {

	private final MuscleGroupRepository muscleGroupRepository;

	public ShowMuscleGroupService(MuscleGroupRepository muscleGroupRepository) {
		this.muscleGroupRepository = muscleGroupRepository;
	}

	@Transactional(readOnly = true)
	public MuscleGroupResponse run(Long id) {
		return MuscleGroupResponse.from(find(id));
	}

	public MuscleGroup find(Long id) {
		return muscleGroupRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("MuscleGroup", id));
	}
}
