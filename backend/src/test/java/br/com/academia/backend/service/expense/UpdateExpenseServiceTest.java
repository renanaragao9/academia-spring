package br.com.academia.backend.service.expense;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.com.academia.backend.dto.requests.ExpenseRequest;
import br.com.academia.backend.entity.Expense;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class UpdateExpenseServiceTest {

	private static final LocalDate DAY = LocalDate.of(2026, 12, 10);

	private static void fill(Expense expense, String status, LocalDate datePayment, BigDecimal amountPaid) {
		UpdateExpenseService.fill(expense, new ExpenseRequest("fixed", status, null, DAY, BigDecimal.TEN, datePayment, amountPaid, 1L, null), null, null, null);
	}

	@Test
	void fillsPaymentWithTodayAndTotalWhenPaid() {
		Expense expense = new Expense();
		fill(expense, "paid", null, null);

		assertEquals(LocalDate.now(), expense.getDatePayment());
		assertEquals(BigDecimal.TEN, expense.getAmountPaid());
	}

	@Test
	void keepsInformedPaymentAndClearsItWhenReopened() {
		Expense expense = new Expense();
		fill(expense, "paid", DAY, BigDecimal.ONE);
		assertEquals(DAY, expense.getDatePayment());
		assertEquals(BigDecimal.ONE, expense.getAmountPaid());

		fill(expense, "pending", null, null);
		assertNull(expense.getDatePayment());
		assertNull(expense.getAmountPaid());
	}

	@Test
	void doesNotInventDateForExpenseAlreadyPaid() {
		Expense expense = new Expense();
		expense.setStatus("paid");
		fill(expense, "paid", null, null);

		assertNull(expense.getDatePayment());
	}

	@Test
	void refusesPaymentWhenNotPaid() {
		assertThrows(ResponseStatusException.class, () -> fill(new Expense(), "pending", DAY, null));
	}
}
