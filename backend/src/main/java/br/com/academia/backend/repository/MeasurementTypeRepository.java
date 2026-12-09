package br.com.academia.backend.repository;

import br.com.academia.backend.entity.MeasurementType;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasurementTypeRepository extends JpaRepository<MeasurementType, Long> {
}
