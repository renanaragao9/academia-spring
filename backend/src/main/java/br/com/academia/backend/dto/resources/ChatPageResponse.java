package br.com.academia.backend.dto.resources;

import java.util.List;

public record ChatPageResponse(List<ChatMessageResponse> messages, Long nextBefore, boolean hasNewer, ChatMessageResponse pinned) {
}
