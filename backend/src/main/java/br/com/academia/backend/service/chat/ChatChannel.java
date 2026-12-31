package br.com.academia.backend.service.chat;

public record ChatChannel(Long companyId, Long studentId) {

	public static ChatChannel staff(Long companyId) {
		return new ChatChannel(companyId, null);
	}

	public static ChatChannel student(Long companyId, Long studentId) {
		return new ChatChannel(companyId, studentId);
	}

	public boolean isStaff() {
		return studentId == null;
	}
}
