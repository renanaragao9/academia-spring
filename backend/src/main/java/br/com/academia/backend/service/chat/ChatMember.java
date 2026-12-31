package br.com.academia.backend.service.chat;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;

public record ChatMember(Company company, Student student, Long userId) {

	public static ChatMember student(Student student) {
		return new ChatMember(student.getCompany(), student, null);
	}

	boolean isStaff() {
		return userId != null;
	}

	Long companyId() {
		return company.getId();
	}

	public Long studentId() {
		return student.getId();
	}

	String attachmentPath(Long id) {
		return (isStaff() ? "/bff/chat/conversations/" + studentId() : "/aluno/bff/chat") + "/attachments/" + id;
	}
}
