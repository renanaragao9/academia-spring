package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.Tablet;

public record TabletResponse(Long id, String name, LocalDateTime lastUsedAt, LocalDateTime createdAt) {

	public record Activated(TabletResponse tablet, String token) {
	}

	public static TabletResponse from(Tablet tablet) {
		return new TabletResponse(tablet.getId(), tablet.getName(), tablet.getLastUsedAt(), tablet.getCreatedAt());
	}
}
