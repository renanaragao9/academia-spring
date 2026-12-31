package br.com.academia.backend.service.chat;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.Test;

class ChatFileTypeTest {

	private static byte[] bytes(String text) {
		return text.getBytes(StandardCharsets.ISO_8859_1);
	}

	@Test
	void trustsTheContentAndNotTheDeclaredType() {
		byte[] page = bytes("<html><script>alert(1)</script></html>");

		assertThat(ChatFileType.detect(page, "foto.png", "image/png")).isEmpty();
		assertThat(ChatFileType.detect(page, "pagina.html", "text/html")).isEmpty();
		assertThat(ChatFileType.detect(page, "notas.txt", "text/html")).contains(ChatFileType.DOWNLOAD);
	}

	@Test
	void recognizesMedia() {
		byte[] webm = bytes("\u001A\u0045\u00DF\u00A3....");

		assertThat(ChatFileType.detect(webm, "audio.webm", "audio/webm;codecs=opus")).contains("audio/webm");
		assertThat(ChatFileType.detect(webm, "video.webm", "video/webm")).contains("video/webm");
		assertThat(ChatFileType.detect(bytes("....ftypisom"), "video.mp4", "video/mp4")).contains("video/mp4");
		assertThat(ChatFileType.detect(bytes("%PDF-1.7"), "ficha.pdf", null)).contains("application/pdf");
	}

	@Test
	void cleansTheFileName() {
		assertThat(ChatFileStorage.name("../../etc/ficha \"1\".pdf")).isEqualTo("ficha 1.pdf");
		assertThat(ChatFileStorage.name(null)).isEqualTo("arquivo");
	}

	@Test
	void acceptsOnlyGifsFromGiphy() {
		assertThat(GifService.isAllowed("https://media1.giphy.com/media/abc/200w.gif")).isTrue();
		assertThat(GifService.isAllowed("https://giphy.com.evil.test/a.gif")).isFalse();
		assertThat(GifService.isAllowed("http://media.giphy.com/a.gif")).isFalse();
		assertThat(GifService.isAllowed("https://media.giphy.com@evil.test/a.gif")).isFalse();
	}
}
