package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

public record CommunityCommentResponse(Long id, String content, LocalDateTime createdAt, CommunityAuthorResponse author, boolean mine) {
}
