package br.com.academia.backend.service.community;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;

public record CommunityMember(Company company, Long studentId, Long userId, String mediaPrefix) {

	public static CommunityMember student(Student student) {
		return new CommunityMember(student.getCompany(), student.getId(), null, "/aluno/bff/community/");
	}

	public static CommunityMember staff(Company company, Long userId) {
		return new CommunityMember(company, null, userId, "/bff/community/");
	}

	boolean isStaff() {
		return userId != null;
	}

	boolean wrote(Long authorStudentId, Long authorUserId) {
		return isStaff() ? userId.equals(authorUserId) : studentId.equals(authorStudentId);
	}
}
