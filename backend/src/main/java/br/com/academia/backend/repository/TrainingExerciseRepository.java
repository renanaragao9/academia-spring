package br.com.academia.backend.repository;

import br.com.academia.backend.entity.TrainingExercise;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingExerciseRepository extends JpaRepository<TrainingExercise, Long> {
}
