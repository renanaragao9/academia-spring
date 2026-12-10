package br.com.academia.backend.repository;

import java.util.List;

import br.com.academia.backend.entity.MonthlyFee;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MonthlyFeeRepository extends JpaRepository<MonthlyFee, Long> {

	List<MonthlyFee> findByStudentId(Long studentId);
}
