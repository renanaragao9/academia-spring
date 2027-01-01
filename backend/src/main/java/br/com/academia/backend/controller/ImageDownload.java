package br.com.academia.backend.controller;

import br.com.academia.backend.service.exercise.ExerciseMediaService;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

final class ImageDownload {

	private ImageDownload() {
	}

	static ResponseEntity<byte[]> response(PhotoStorage.Photo photo) {
		return response(photo.content(), photo.contentType());
	}

	static ResponseEntity<byte[]> response(ExerciseMediaService.Media media) {
		return response(media.content(), media.contentType());
	}

	private static ResponseEntity<byte[]> response(byte[] content, MediaType contentType) {
		return ResponseEntity.ok().contentType(contentType).body(content);
	}
}
