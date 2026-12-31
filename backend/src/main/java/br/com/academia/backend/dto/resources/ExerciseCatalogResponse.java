package br.com.academia.backend.dto.resources;

import java.util.List;

public record ExerciseCatalogResponse(
	List<Item> muscleGroups,
	List<Item> equipmentTypes,
	List<ExerciseItem> exercises
) {

	public record Item(String name, String description) {
	}

	public record ExerciseItem(String name, String muscleGroup, String equipmentType, String image, String gif) {
	}
}
