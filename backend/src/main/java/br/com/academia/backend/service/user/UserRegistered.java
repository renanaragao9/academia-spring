package br.com.academia.backend.service.user;

public record UserRegistered(Long id, String name, String email, String companyName, String password) {

	@Override
	public String toString() {
		return "UserRegistered[id=" + id + "]";
	}
}
