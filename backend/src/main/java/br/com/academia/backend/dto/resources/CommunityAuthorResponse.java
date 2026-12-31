package br.com.academia.backend.dto.resources;

public record CommunityAuthorResponse(Long studentId, String name, String imagePath, boolean staff) {
}
