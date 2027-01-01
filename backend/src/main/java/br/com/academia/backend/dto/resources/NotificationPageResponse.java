package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;
import java.util.List;

public record NotificationPageResponse(List<Item> items, boolean hasMore, long unread, long total) {

	public record Item(Long id, String kind, String title, String description, String href, LocalDateTime createdAt, boolean read) {
	}
}
