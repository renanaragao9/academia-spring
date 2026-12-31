package br.com.academia.backend.service.chat;

public record ChatEvent(Long companyId, Long studentId, Long messageId, boolean created, boolean fromStaff) {

	static ChatEvent created(ChatMember member, Long studentId, Long messageId) {
		return new ChatEvent(member.companyId(), studentId, messageId, true, member.isStaff());
	}

	static ChatEvent changed(ChatMember member, Long messageId) {
		return new ChatEvent(member.companyId(), member.studentId(), messageId, false, member.isStaff());
	}

	String json() {
		return "{\"type\":\"" + (created ? "message" : "changed") + "\",\"studentId\":" + studentId + ",\"messageId\":" + messageId + ",\"fromStaff\":" + fromStaff + "}";
	}
}
