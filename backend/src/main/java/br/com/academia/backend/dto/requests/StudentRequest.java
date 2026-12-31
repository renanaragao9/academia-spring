package br.com.academia.backend.dto.requests;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record StudentRequest(
	@NotBlank String name,
	@NotBlank String code,
	@NotBlank @Email String email,
	String phone,
	String imagePath,
	@Size(max = 255) String emergencyContactName,
	@Size(max = 40) String emergencyContactPhone,
	String gender,
	@Size(max = 60) String goal,
	String color,
	String status,
	@Size(min = 8) String password,
	LocalDate birthDate,
	LocalDate entryDate,
	@PositiveOrZero @Digits(integer = 3, fraction = 2) BigDecimal weight,
	@PositiveOrZero @Digits(integer = 3, fraction = 2) BigDecimal height,
	Boolean isActive,
	Long responsibleId,
	Long companyId
) {
}
