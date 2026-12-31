package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.Student;

public record StudentResponse(
	Long id,
	String name,
	String code,
	String email,
	String phone,
	String imagePath,
	String emergencyContactName,
	String emergencyContactPhone,
	String gender,
	String goal,
	String color,
	String status,
	LocalDate birthDate,
	LocalDate entryDate,
	LocalDateTime lastAccessAt,
	LocalDateTime lastCheckInAt,
	BigDecimal weight,
	BigDecimal height,
	boolean isActive,
	Long responsibleId,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static StudentResponse from(Student student) {
		return new StudentResponse(
				student.getId(),
				student.getName(),
				student.getCode(),
				student.getEmail(),
				student.getPhone(),
				photoUrl(student),
				student.getEmergencyContactName(),
				student.getEmergencyContactPhone(),
				student.getGender(),
				student.getGoal(),
				student.getColor(),
				student.getStatus(),
				student.getBirthDate(),
				student.getEntryDate(),
				student.getLastAccessAt(),
				student.getLastCheckInAt(),
				student.getWeight(),
				student.getHeight(),
				student.isActive(),
				student.getResponsible() == null ? null : student.getResponsible().getId(),
				student.getCompany() == null ? null : student.getCompany().getId(),
				student.getCreatedAt(),
				student.getUpdatedAt());
	}

	private static String photoUrl(Student student) {
		String path = student.getImagePath();

		if (path == null || path.startsWith("/") || path.startsWith("http")) {
			return path;
		}

		return "/bff/students/" + student.getId() + "/photo?v=" + Integer.toHexString(path.hashCode());
	}
}
