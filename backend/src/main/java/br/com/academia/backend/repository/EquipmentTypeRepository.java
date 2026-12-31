package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.EquipmentType;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EquipmentTypeRepository extends JpaRepository<EquipmentType, Long> {

	List<EquipmentType> findAllByCompanyId(Long companyId);

}
