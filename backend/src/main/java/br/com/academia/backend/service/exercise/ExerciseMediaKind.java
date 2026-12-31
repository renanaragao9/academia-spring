package br.com.academia.backend.service.exercise;

import java.util.Locale;

public enum ExerciseMediaKind {
	IMAGE, GIF;

	public String slug() {
		return name().toLowerCase(Locale.ROOT);
	}

	public static boolean isStored(String path) {
		return path != null && !path.startsWith("/") && !path.startsWith("http");
	}

	public String url(Long exerciseId, String path) {
		if (!isStored(path)) {
			return path;
		}

		return "/bff/exercises/" + exerciseId + "/" + slug() + "?v=" + Integer.toHexString(path.hashCode());
	}
}
