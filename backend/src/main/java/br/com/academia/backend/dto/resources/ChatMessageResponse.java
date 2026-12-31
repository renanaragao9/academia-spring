package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;
import java.util.List;

public record ChatMessageResponse(
	Long id,
	String content,
	LocalDateTime createdAt,
	boolean mine,
	boolean read,
	String userName,
	boolean edited,
	boolean deleted,
	boolean forwarded,
	boolean editable,
	String gifUrl,
	String myReaction,
	String otherReaction,
	Reply reply,
	List<Attachment> attachments
) {

	public record Reply(Long id, String content, boolean mine, String userName, boolean deleted, String kind) {
	}

	public record Attachment(Long id, String name, String mime, long size, String url) {
	}
}
