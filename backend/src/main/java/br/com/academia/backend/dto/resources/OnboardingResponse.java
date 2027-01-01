package br.com.academia.backend.dto.resources;

public record OnboardingResponse(
	boolean finished,
	boolean configuration,
	boolean plans,
	boolean exercises,
	boolean students,
	boolean fees,
	boolean sheets
) {
}
