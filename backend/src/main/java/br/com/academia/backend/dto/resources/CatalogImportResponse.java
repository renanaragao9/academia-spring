package br.com.academia.backend.dto.resources;

public record CatalogImportResponse(
	Count muscleGroups,
	Count equipmentTypes,
	Count exercises
) {

	public record Count(int created, int updated) {
	}
}
