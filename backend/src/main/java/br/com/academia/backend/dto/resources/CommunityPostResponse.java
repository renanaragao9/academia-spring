package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

public record CommunityPostResponse(
	Long id,
	String content,
	String imagePath,
	LocalDateTime createdAt,
	CommunityAuthorResponse author,
	long likes,
	long comments,
	boolean liked,
	boolean mine
) {
}
