package br.com.academia.backend.storage;

import java.util.Arrays;
import java.util.Optional;

import org.springframework.http.MediaType;

public enum ImageFormat {
	JPEG("jpg", MediaType.IMAGE_JPEG),
	PNG("png", MediaType.IMAGE_PNG),
	WEBP("webp", MediaType.parseMediaType("image/webp")),
	GIF("gif", MediaType.IMAGE_GIF);

	private final String extension;

	private final MediaType contentType;

	ImageFormat(String extension, MediaType contentType) {
		this.extension = extension;
		this.contentType = contentType;
	}

	public String extension() {
		return extension;
	}

	public MediaType contentType() {
		return contentType;
	}

	public static Optional<ImageFormat> detect(byte[] content) {
		return Arrays.stream(values()).filter(format -> format.matches(content)).findFirst();
	}

	private boolean matches(byte[] content) {
		return switch (this) {
			case JPEG -> startsWith(content, 0, 0xFF, 0xD8, 0xFF);
			case PNG -> startsWith(content, 0, 0x89, 'P', 'N', 'G');
			case WEBP -> startsWith(content, 0, 'R', 'I', 'F', 'F') && startsWith(content, 8, 'W', 'E', 'B', 'P');
			case GIF -> startsWith(content, 0, 'G', 'I', 'F', '8');
		};
	}

	private static boolean startsWith(byte[] content, int offset, int... signature) {
		if (content.length < offset + signature.length) {
			return false;
		}
		for (int i = 0; i < signature.length; i++) {
			if ((content[offset + i] & 0xFF) != signature[i]) {
				return false;
			}
		}

		return true;
	}
}
