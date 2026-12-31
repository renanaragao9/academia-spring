package br.com.academia.backend.mail;

public final class MailValues {

	private MailValues() {
	}

	public static String clean(String value) {
		if (value == null) {
			return "";
		}
		String text = value.trim();
		if (text.length() >= 2 && text.startsWith("\"") && text.endsWith("\"")) {
			text = text.substring(1, text.length() - 1).trim();
		}

		return text.equalsIgnoreCase("null") ? "" : text;
	}
}
