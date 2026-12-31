package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommunityCommentRequest(@NotBlank @Size(max = 1000) String content) {
}
