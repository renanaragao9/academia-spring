package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.MuscleGroup;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MuscleGroupRepository extends JpaRepository<MuscleGroup, Long> {

	List<MuscleGroup> findAllByCompanyId(Long companyId);

}
