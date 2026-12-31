package br.com.academia.backend.repository;

import br.com.academia.backend.entity.Expense;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

	boolean existsByExpenseTypeId(Long expenseTypeId);
}
