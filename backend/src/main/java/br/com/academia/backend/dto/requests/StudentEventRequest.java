package br.com.academia.backend.dto.requests;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record StudentEventRequest(
	@NotNull @Size(max = 100) List<@NotNull @Valid Event> events,
	@NotNull @Size(max = 100) List<@NotNull @Valid Workout> workout
) {

	public record Event(
		@NotNull @Pattern(regexp = "VIEW|CLICK|TIME") String type,
		@NotBlank @Size(max = 60) String screen,
		@Size(max = 80) String label,
		@Min(0) @Max(300) int seconds
	) {
	}

	public record Workout(
		@NotNull @Pattern(regexp = "START|SERIES|UNDO|REST_SKIP|PAUSE") String type,
		@NotNull Long divisionId,
		Long exerciseId,
		@Min(0) @Max(100) Integer doneSeries,
		@Min(0) @Max(3600) Integer restSeconds
	) {
	}
}
