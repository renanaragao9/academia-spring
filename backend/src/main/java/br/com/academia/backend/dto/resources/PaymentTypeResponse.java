package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.PaymentType;

public record PaymentTypeResponse(
	Long id,
	String name,
	String description,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static PaymentTypeResponse from(PaymentType paymentType) {
		return new PaymentTypeResponse(
				paymentType.getId(),
				paymentType.getName(),
				paymentType.getDescription(),
				paymentType.isActive(),
				paymentType.getCompany() == null ? null : paymentType.getCompany().getId(),
				paymentType.getCreatedAt(),
				paymentType.getUpdatedAt());
	}
}
