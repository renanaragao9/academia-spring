package br.com.academia.backend.security;

import java.util.List;

import org.springframework.http.HttpMethod;

public final class Resources {

	public static final List<String> ALL = List.of(
			"students", "users", "roles", "permissions", "configurations",
			"expenses", "expense-types", "equipment-types", "exercises", "measurement-types",
			"monthly-fees", "muscle-groups", "payment-types", "plan-types",
			"training-sheets", "training-sheet-divisions", "training-divisions", "training-exercises",
			"assessments", "assessment-items", "student-health", "check-ins", "community", "chat", "reports");

	public static final List<String> ACTIONS = List.of("view", "create", "update", "delete");

	private Resources() {
	}

	public static String code(String resource, String action) {
		return resource + "." + action;
	}

	public static String action(HttpMethod method) {
		if (HttpMethod.GET.equals(method)) {
			return "view";
		}
		if (HttpMethod.POST.equals(method)) {
			return "create";
		}
		if (HttpMethod.DELETE.equals(method)) {
			return "delete";
		}

		return "update";
	}
}
