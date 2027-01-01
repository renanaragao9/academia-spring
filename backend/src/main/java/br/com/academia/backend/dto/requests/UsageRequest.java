package br.com.academia.backend.dto.requests;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UsageRequest(@NotEmpty @Size(max = 100) List<@NotNull @Valid Event> events) {

	public record Event(
		@NotNull @Pattern(regexp = "VIEW|CLICK|TIME") String type,
		@NotBlank @Size(max = 200) @Pattern(regexp = "/app(/.*)?") String path,
		@Size(max = 80) String label,
		@Min(0) @Max(300) int seconds
	) {
	}
}
