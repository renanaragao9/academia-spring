package br.com.academia.backend.repository;

import br.com.academia.backend.entity.ExpenseType;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseTypeRepository extends JpaRepository<ExpenseType, Long> {
}
