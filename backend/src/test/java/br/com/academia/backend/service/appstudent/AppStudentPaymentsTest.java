package br.com.academia.backend.service.appstudent;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import br.com.academia.backend.dto.resources.AppStudentResponse;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.entity.PaymentType;
import br.com.academia.backend.entity.PlanType;

import org.junit.jupiter.api.Test;

class AppStudentPaymentsTest {

	private static final LocalDate TODAY = LocalDate.of(2027, 1, 10);

	@Test
	void listsNewestFirstWithoutCanceledFees() {
		MonthlyFee paid = fee("paid", LocalDate.of(2026, 12, 5));
		paid.setAmountPaid(new BigDecimal("85.00"));
		MonthlyFee late = fee("pending", LocalDate.of(2027, 1, 5));
		MonthlyFee canceled = fee("canceled", LocalDate.of(2027, 2, 5));

		List<AppStudentResponse.Payment> payments = AppStudentService.payments(List.of(paid, canceled, late), TODAY);

		assertThat(payments).extracting(AppStudentResponse.Payment::status).containsExactly("pending", "paid");
		assertThat(payments).extracting(AppStudentResponse.Payment::overdue).containsExactly(true, false);
		assertThat(payments).extracting(AppStudentResponse.Payment::amount).containsExactly(new BigDecimal("90.00"), new BigDecimal("85.00"));
	}

	private static MonthlyFee fee(String status, LocalDate dueDate) {
		PlanType plan = new PlanType();
		plan.setName("Mensal");
		PaymentType type = new PaymentType();
		type.setName("Pix");
		MonthlyFee fee = new MonthlyFee();
		fee.setStatus(status);
		fee.setStartDate(dueDate);
		fee.setEndDate(dueDate.plusDays(30));
		fee.setDueDate(dueDate);
		fee.setFullPayment(new BigDecimal("100.00"));
		fee.setDiscountPayment(new BigDecimal("10.00"));
		fee.setPlanType(plan);
		fee.setPaymentType(type);

		return fee;
	}
}
