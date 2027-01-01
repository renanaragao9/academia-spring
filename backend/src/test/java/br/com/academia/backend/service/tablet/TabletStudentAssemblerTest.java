package br.com.academia.backend.service.tablet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;

import br.com.academia.backend.dto.resources.TabletStudentResponse;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.entity.TrainingSheet;

import org.junit.jupiter.api.Test;

class TabletStudentAssemblerTest {

	private static final LocalDate TODAY = LocalDate.of(2026, 12, 31);

	private static MonthlyFee fee(String plan, String status, int startsIn, int endsIn) {
		PlanType planType = new PlanType();
		planType.setName(plan);
		MonthlyFee fee = new MonthlyFee();
		fee.setPlanType(planType);
		fee.setStatus(status);
		fee.setStartDate(TODAY.plusDays(startsIn));
		fee.setEndDate(TODAY.plusDays(endsIn));
		fee.setDueDate(TODAY.plusDays(startsIn));

		return fee;
	}

	@Test
	void showsThePlanValidToday() {
		TabletStudentResponse.Plan plan = plan(fee("Antigo", "paid", -60, -30), fee("Atual", "paid", -10, 20), fee("Futuro", "paid", 21, 50));

		assertEquals("Atual", plan.name());
		assertFalse(plan.overdue());
	}

	@Test
	void ignoresCanceledFeesAndWarnsAboutLateOnes() {
		assertNull(TabletStudentAssembler.plan(List.of(fee("Cancelado", "canceled", -1, 30)), TODAY));
		assertTrue(plan(fee("Atual", "pending", -10, 20)).overdue());
		assertFalse(plan(fee("Atual", "pending", 0, 30)).overdue());
	}

	@Test
	void showsOnlySheetsInTheirPeriod() {
		TrainingSheet sheet = new TrainingSheet();
		assertTrue(TabletStudentAssembler.isCurrent(sheet, TODAY));

		sheet.setEndDate(TODAY.minusDays(1));
		assertFalse(TabletStudentAssembler.isCurrent(sheet, TODAY));

		sheet.setEndDate(TODAY);
		assertTrue(TabletStudentAssembler.isCurrent(sheet, TODAY));

		sheet.setActive(false);
		assertFalse(TabletStudentAssembler.isCurrent(sheet, TODAY));
	}

	@Test
	void keepsEndedAndInactiveSheetsAsHistory() {
		TrainingSheet sheet = new TrainingSheet();
		assertFalse(TabletStudentAssembler.isPast(sheet, TODAY));

		sheet.setEndDate(TODAY.minusDays(1));
		assertTrue(TabletStudentAssembler.isPast(sheet, TODAY));

		sheet.setEndDate(null);
		sheet.setActive(false);
		assertTrue(TabletStudentAssembler.isPast(sheet, TODAY));

		sheet.setStartDate(TODAY.plusDays(1));
		assertFalse(TabletStudentAssembler.isPast(sheet, TODAY));
	}

	@Test
	void acceptsOnlyTheNumberOfTheCode() {
		assertEquals("AL007", TabletSessionService.studentCode("7"));
		assertEquals("AL1234", TabletSessionService.studentCode("1234"));
		assertEquals("482913", TabletSessionService.studentCode(" 482913 "));
		assertEquals("AL007", TabletSessionService.studentCode(" al007 "));
		assertEquals("VIP-1", TabletSessionService.studentCode("vip-1"));
	}

	private static TabletStudentResponse.Plan plan(MonthlyFee... fees) {
		return TabletStudentAssembler.plan(List.of(fees), TODAY);
	}
}
