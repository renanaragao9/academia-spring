package br.com.academia.backend.dto.resources;

import java.util.List;

public record CommunityFeedResponse(List<CommunityPostResponse> posts, Long nextBefore) {
}
