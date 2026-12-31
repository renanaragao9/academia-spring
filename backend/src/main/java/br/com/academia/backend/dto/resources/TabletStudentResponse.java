package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record TabletStudentResponse(
	Profile profile,
	List<LocalDateTime> checkIns,
	Plan plan,
	List<Sheet> sheets,
	List<Assessment> assessments
) {

	public record Profile(
		String name,
		String code,
		String imagePath,
		String goal,
		LocalDate birthDate,
		LocalDate entryDate,
		BigDecimal weight,
		BigDecimal height,
		String responsibleName
	) {
	}

	public record Plan(Long planTypeId, String name, LocalDate startDate, LocalDate endDate, LocalDate dueDate, boolean paid, boolean overdue) {
	}

	public record Sheet(Long id, String name, LocalDate startDate, LocalDate endDate, List<Division> divisions) {
	}

	public record Division(Long id, String name, List<Exercise> exercises) {
	}

	public record Exercise(
		Long id,
		String name,
		String description,
		String muscleGroup,
		String equipmentType,
		String imagePath,
		String gifPath,
		Short series,
		String repetitions,
		BigDecimal load,
		Short restSeconds,
		String observation
	) {
	}

	public record Assessment(Long id, String name, LocalDate date, List<Measure> measures) {
	}

	public record Measure(Long measurementTypeId, String name, BigDecimal value, String unit) {
	}
}
