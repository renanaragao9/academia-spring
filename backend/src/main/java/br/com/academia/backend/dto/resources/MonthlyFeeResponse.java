package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

import br.com.academia.backend.entity.MonthlyFee;

public record MonthlyFeeResponse(
	Long id,
	UUID uuid,
	String status,
	boolean overdue,
	LocalDate datePayment,
	LocalDate startDate,
	LocalDate endDate,
	BigDecimal fullPayment,
	BigDecimal discountPayment,
	BigDecimal amountPaid,
	Long studentId,
	Long paymentTypeId,
	Long planTypeId,
	Long userId,
	Long companyId,
	LocalDateTime createdAt,
	LocalDateTime updatedAt,
	LocalDate dueDate
) {

	public static MonthlyFeeResponse from(MonthlyFee monthlyFee) {
		return new MonthlyFeeResponse(
				monthlyFee.getId(),
				monthlyFee.getUuid(),
				monthlyFee.getStatus(),
				"pending".equals(monthlyFee.getStatus()) && monthlyFee.getDueDate().isBefore(LocalDate.now()),
				monthlyFee.getDatePayment(),
				monthlyFee.getStartDate(),
				monthlyFee.getEndDate(),
				monthlyFee.getFullPayment(),
				monthlyFee.getDiscountPayment(),
				monthlyFee.getAmountPaid(),
				monthlyFee.getStudent().getId(),
				monthlyFee.getPaymentType().getId(),
				monthlyFee.getPlanType().getId(),
				monthlyFee.getUser() == null ? null : monthlyFee.getUser().getId(),
				monthlyFee.getCompany() == null ? null : monthlyFee.getCompany().getId(),
				monthlyFee.getCreatedAt(),
				monthlyFee.getUpdatedAt(),
				monthlyFee.getDueDate());
	}
}
