package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record WorkoutLogResponse(
	long id,
	String type,
	String source,
	long divisionId,
	String sheet,
	String division,
	Long exerciseId,
	String exercise,
	Integer doneSeries,
	Integer totalSeries,
	String repetitions,
	BigDecimal load,
	Integer restSeconds,
	LocalDateTime at
) {
}
