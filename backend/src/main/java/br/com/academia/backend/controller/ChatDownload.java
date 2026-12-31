package br.com.academia.backend.controller;

import java.nio.charset.StandardCharsets;
import java.time.Duration;

import br.com.academia.backend.entity.ChatAttachment;
import br.com.academia.backend.service.chat.ChatService;

import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

final class ChatDownload {

	private ChatDownload() {
	}

	static ResponseEntity<byte[]> response(ChatService.Download download) {
		ChatAttachment attachment = download.attachment();
		MediaType type = MediaType.parseMediaType(attachment.getMime());
		ContentDisposition disposition = (MediaType.APPLICATION_OCTET_STREAM.equals(type) ? ContentDisposition.attachment() : ContentDisposition.inline())
				.filename(attachment.getName(), StandardCharsets.UTF_8)
				.build();

		return ResponseEntity.ok()
				.contentType(type)
				.cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePrivate())
				.header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
				.body(download.content());
	}
}
