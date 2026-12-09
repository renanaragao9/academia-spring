package br.com.academia.backend.repository;

import br.com.academia.backend.entity.PlanType;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PlanTypeRepository extends JpaRepository<PlanType, Long> {
}
