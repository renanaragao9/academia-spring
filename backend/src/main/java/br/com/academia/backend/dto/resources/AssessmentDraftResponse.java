package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.AssessmentDraft;

public record AssessmentDraftResponse(
	Long id,
	String name,
	Long studentId,
	String payload,
	LocalDateTime updatedAt
) {

	public static AssessmentDraftResponse from(AssessmentDraft draft) {
		return new AssessmentDraftResponse(draft.getId(), draft.getName(), draft.getStudentId(), draft.getPayload(), draft.getUpdatedAt());
	}
}
