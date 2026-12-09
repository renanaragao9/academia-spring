package br.com.academia.backend.dto.requests;

import java.util.Map;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ConfigurationRequest(
	@NotBlank String name,
	String cnpj,
	@Email String email,
	String phone,
	String whatsapp,
	String emergencyPhone,
	String zipCode,
	String address,
	String number,
	String complement,
	String neighborhood,
	String city,
	String state,
	String website,
	String instagram,
	String facebook,
	String youtube,
	String logo,
	String favicon,
	String primaryColor,
	String description,
	String notes,
	String openingHours,
	Map<String, Object> landingConfig,
	Long companyId
) {
}
