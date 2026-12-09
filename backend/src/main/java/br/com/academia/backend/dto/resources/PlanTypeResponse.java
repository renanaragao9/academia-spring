package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import br.com.academia.backend.entity.PlanType;

public record PlanTypeResponse(
	Long id,
	String name,
	String description,
	BigDecimal amountBase,
	Short periodDays,
	boolean isActive,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt
) {

	public static PlanTypeResponse from(PlanType planType) {
		return new PlanTypeResponse(
				planType.getId(),
				planType.getName(),
				planType.getDescription(),
				planType.getAmountBase(),
				planType.getPeriodDays(),
				planType.isActive(),
				planType.getCompany() == null ? null : planType.getCompany().getId(),
				planType.getCreatedAt(),
				planType.getUpdatedAt());
	}
}
