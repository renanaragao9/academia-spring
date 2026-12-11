package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.TrainingSheetDraft;

public record TrainingSheetDraftResponse(
	Long id,
	String name,
	Long studentId,
	String payload,
	LocalDateTime updatedAt
) {

	public static TrainingSheetDraftResponse from(TrainingSheetDraft draft) {
		return new TrainingSheetDraftResponse(draft.getId(), draft.getName(), draft.getStudentId(), draft.getPayload(), draft.getUpdatedAt());
	}
}
