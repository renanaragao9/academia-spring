package br.com.academia.backend.dto.resources;

import java.util.List;

public record AppStudentLoginResponse(String token, List<Company> companies) {

	public record Company(Long id, String name) {
	}
}
