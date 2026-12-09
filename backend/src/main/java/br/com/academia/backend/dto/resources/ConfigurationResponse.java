package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;
import java.util.Map;

import br.com.academia.backend.entity.Configuration;

public record ConfigurationResponse(
	Long id,
	String name,
	String cnpj,
	String email,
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
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static ConfigurationResponse from(Configuration configuration) {
		return new ConfigurationResponse(
				configuration.getId(),
				configuration.getName(),
				configuration.getCnpj(),
				configuration.getEmail(),
				configuration.getPhone(),
				configuration.getWhatsapp(),
				configuration.getEmergencyPhone(),
				configuration.getZipCode(),
				configuration.getAddress(),
				configuration.getNumber(),
				configuration.getComplement(),
				configuration.getNeighborhood(),
				configuration.getCity(),
				configuration.getState(),
				configuration.getWebsite(),
				configuration.getInstagram(),
				configuration.getFacebook(),
				configuration.getYoutube(),
				configuration.getLogo(),
				configuration.getFavicon(),
				configuration.getPrimaryColor(),
				configuration.getDescription(),
				configuration.getNotes(),
				configuration.getOpeningHours(),
				configuration.getLandingConfig(),
				configuration.getCompany() == null ? null : configuration.getCompany().getId(),
				configuration.getCreatedAt(),
				configuration.getUpdatedAt());
	}
}
