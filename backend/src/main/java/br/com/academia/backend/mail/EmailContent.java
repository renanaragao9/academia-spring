package br.com.academia.backend.mail;

import java.util.List;
import java.util.stream.Collectors;

public record EmailContent(String title, String preheader, List<String> paragraphs, List<Detail> details, String actionLabel, String actionUrl, String note) {

	public record Detail(String label, String value) {
	}

	public static EmailContent of(String title, String... paragraphs) {
		return new EmailContent(title, paragraphs.length == 0 ? title : paragraphs[0], List.of(paragraphs), List.of(), null, null, null);
	}

	public EmailContent withDetails(Detail... values) {
		return new EmailContent(title, preheader, paragraphs, List.of(values), actionLabel, actionUrl, note);
	}

	public EmailContent withAction(String label, String url) {
		return new EmailContent(title, preheader, paragraphs, details, label, url, note);
	}

	public EmailContent withNote(String text) {
		return new EmailContent(title, preheader, paragraphs, details, actionLabel, actionUrl, text);
	}

	public boolean hasAction() {
		return actionLabel != null && !actionLabel.isBlank() && actionUrl != null && !actionUrl.isBlank();
	}

	public String asText() {
		StringBuilder text = new StringBuilder(title).append("\n\n").append(String.join("\n\n", paragraphs));
		if (!details.isEmpty()) {
			text.append("\n\n").append(details.stream()
					.map(detail -> detail.label() + ": " + detail.value())
					.collect(Collectors.joining("\n")));
		}
		if (hasAction()) {
			text.append("\n\n").append(actionLabel).append(": ").append(actionUrl);
		}
		if (note != null) {
			text.append("\n\n").append(note);
		}

		return text.toString();
	}
}
