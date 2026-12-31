package br.com.academia.backend.dto.resources;

import br.com.academia.backend.entity.TrainingSheetTemplate;

public record TrainingSheetTemplateResponse(Long id, String name, String payload) {

	public static TrainingSheetTemplateResponse from(TrainingSheetTemplate template) {
		return new TrainingSheetTemplateResponse(template.getId(), template.getName(), template.getPayload());
	}
}
