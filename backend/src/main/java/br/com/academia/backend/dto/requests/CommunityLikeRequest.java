package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotNull;

public record CommunityLikeRequest(@NotNull Boolean liked) {
}
