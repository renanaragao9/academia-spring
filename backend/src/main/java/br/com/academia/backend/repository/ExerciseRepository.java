package br.com.academia.backend.repository;

import br.com.academia.backend.entity.Exercise;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
}
