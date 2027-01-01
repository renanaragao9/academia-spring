package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record AppStudentResponse(String email, String phone, PublicCompanyResponse company, TabletStudentResponse student, List<Payment> payments, List<TabletStudentResponse.Sheet> pastSheets) {

	public record Payment(
			Long id,
			String planName,
			String paymentTypeName,
			String status,
			boolean overdue,
			LocalDate startDate,
			LocalDate endDate,
			LocalDate dueDate,
			LocalDate datePayment,
			BigDecimal amount
	) {
	}
}
