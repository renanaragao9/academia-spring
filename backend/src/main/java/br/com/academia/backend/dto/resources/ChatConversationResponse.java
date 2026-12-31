package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

public record ChatConversationResponse(
	Long studentId,
	String name,
	String imagePath,
	boolean active,
	String lastMessage,
	String lastKind,
	boolean lastDeleted,
	boolean lastRead,
	LocalDateTime lastAt,
	boolean lastMine,
	long unread,
	boolean pinned,
	boolean archived
) {
}
