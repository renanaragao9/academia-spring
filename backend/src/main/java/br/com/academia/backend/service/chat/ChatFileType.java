package br.com.academia.backend.service.chat;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import br.com.academia.backend.storage.ImageFormat;

final class ChatFileType {

	static final String DOWNLOAD = "application/octet-stream";

	private static final Set<String> DOCUMENTS = Set.of("doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp", "csv", "txt", "zip", "rar", "7z");

	private ChatFileType() {
	}

	static Optional<String> detect(byte[] content, String name, String declared) {
		Optional<ImageFormat> image = ImageFormat.detect(content);
		if (image.isPresent()) {
			return image.map(format -> format.contentType().toString());
		}

		boolean isAudio = declared != null && declared.startsWith("audio/");
		if (has(content, 4, "ftyp")) {
			return Optional.of(isAudio || has(content, 8, "M4A") ? "audio/mp4" : "video/mp4");
		}
		if (has(content, 0, "\u001A\u0045\u00DF\u00A3")) {
			return Optional.of(isAudio ? "audio/webm" : "video/webm");
		}
		if (has(content, 0, "OggS")) {
			return Optional.of("audio/ogg");
		}
		if (has(content, 0, "RIFF") && has(content, 8, "WAVE")) {
			return Optional.of("audio/wav");
		}
		if (has(content, 0, "ID3") || content.length > 1 && (content[0] & 0xFF) == 0xFF && (content[1] & 0xE6) == 0xE2) {
			return Optional.of("audio/mpeg");
		}
		if (has(content, 0, "%PDF-")) {
			return Optional.of("application/pdf");
		}

		return DOCUMENTS.contains(extension(name)) ? Optional.of(DOWNLOAD) : Optional.empty();
	}

	static String kind(String mime) {
		if (mime.startsWith("image/")) {
			return "image";
		}
		if (mime.startsWith("video/")) {
			return "video";
		}

		return mime.startsWith("audio/") ? "audio" : "file";
	}

	static String extension(String name) {
		int dot = name.lastIndexOf('.');

		return dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
	}

	private static boolean has(byte[] content, int offset, String signature) {
		byte[] expected = signature.getBytes(StandardCharsets.ISO_8859_1);
		if (content.length < offset + expected.length) {
			return false;
		}
		for (int i = 0; i < expected.length; i++) {
			if (content[offset + i] != expected[i]) {
				return false;
			}
		}

		return true;
	}
}
