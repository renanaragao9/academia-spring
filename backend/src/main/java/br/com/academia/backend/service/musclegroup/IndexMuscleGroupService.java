package br.com.academia.backend.service.musclegroup;

import java.util.List;

import br.com.academia.backend.dto.resources.MuscleGroupResponse;
import br.com.academia.backend.repository.MuscleGroupRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexMuscleGroupService {

	private final MuscleGroupRepository muscleGroupRepository;

	public IndexMuscleGroupService(MuscleGroupRepository muscleGroupRepository) {
		this.muscleGroupRepository = muscleGroupRepository;
	}

	@Transactional(readOnly = true)
	public List<MuscleGroupResponse> run() {
		return muscleGroupRepository.findAll().stream().map(MuscleGroupResponse::from).toList();
	}
}
