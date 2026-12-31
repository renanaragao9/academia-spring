package br.com.academia.backend.mail;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.Year;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

@Component
public class EmailTemplate {

	private static final Pattern PLACEHOLDER = Pattern.compile("\\{\\{(\\w+)}}");

	private static final String PARAGRAPH = "<p style=\"margin:0 0 16px 0;font-size:15px;line-height:24px;color:#3f3f46;\">%s</p>";

	private static final String DETAIL = "<tr><td style=\"padding:8px 0;font-size:14px;color:#71717a;\">%s</td><td align=\"right\" style=\"padding:8px 0;font-size:15px;font-weight:700;color:#18181b;word-break:break-all;\">%s</td></tr>";

	private static final String NOTE = "<p style=\"margin:0 0 20px 0;font-size:13px;line-height:20px;color:#71717a;\">%s</p>";

	private final String details = load("details.html");

	private final String layout = load("layout.html");

	private final String action = load("action.html");

	public String render(String brand, EmailContent content) {
		String paragraphs = content.paragraphs().stream()
				.map(text -> PARAGRAPH.formatted(escape(text).replace("\n", "<br>")))
				.collect(Collectors.joining("\n"));
		String button = content.hasAction()
				? fill(action, Map.of("label", escape(content.actionLabel()), "url", escape(safeUrl(content.actionUrl()))))
				: "";

		String rows = content.details().stream()
				.map(detail -> DETAIL.formatted(escape(detail.label()), escape(detail.value())))
				.collect(Collectors.joining("\n"));

		return fill(layout, Map.of(
				"details", rows.isEmpty() ? "" : fill(details, Map.of("rows", rows)),
				"note", content.note() == null ? "" : NOTE.formatted(escape(content.note())),
				"initial", escape(brand.isBlank() ? "" : brand.substring(0, brand.offsetByCodePoints(0, 1)).toUpperCase()),
				"brand", escape(brand),
				"title", escape(content.title()),
				"preheader", escape(content.preheader()),
				"content", paragraphs,
				"action", button,
				"year", Year.now().toString()));
	}

	private static String safeUrl(String url) {
		if (!url.startsWith("https://") && !url.startsWith("http://")) {
			throw new IllegalArgumentException("O link do e-mail deve começar com http ou https.");
		}

		return url;
	}

	private static String escape(String value) {
		return value == null ? "" : HtmlUtils.htmlEscape(value, StandardCharsets.UTF_8.name());
	}

	private static String fill(String template, Map<String, String> values) {
		return PLACEHOLDER.matcher(template)
				.replaceAll(match -> Matcher.quoteReplacement(values.getOrDefault(match.group(1), "")));
	}

	private static String load(String name) {
		try (InputStream stream = new ClassPathResource("templates/email/" + name).getInputStream()) {
			return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
		}
		catch (IOException exception) {
			throw new UncheckedIOException(exception);
		}
	}
}
