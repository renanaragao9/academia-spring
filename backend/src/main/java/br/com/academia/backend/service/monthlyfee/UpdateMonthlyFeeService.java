package br.com.academia.backend.service.monthlyfee;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.com.academia.backend.dto.requests.MonthlyFeeRequest;
import br.com.academia.backend.dto.resources.MonthlyFeeResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.entity.PaymentType;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.MonthlyFeeRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.paymenttype.ShowPaymentTypeService;
import br.com.academia.backend.service.plantype.ShowPlanTypeService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.user.ShowUserService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UpdateMonthlyFeeService {

	private final MonthlyFeeRepository monthlyFeeRepository;

	private final ShowMonthlyFeeService showMonthlyFeeService;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowPaymentTypeService showPaymentTypeService;

	private final ShowPlanTypeService showPlanTypeService;

	private final ShowUserService showUserService;

	public UpdateMonthlyFeeService(
			MonthlyFeeRepository monthlyFeeRepository,
			ShowMonthlyFeeService showMonthlyFeeService,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowPaymentTypeService showPaymentTypeService,
			ShowPlanTypeService showPlanTypeService,
			ShowUserService showUserService
		) {
			this.monthlyFeeRepository = monthlyFeeRepository;
			this.showMonthlyFeeService = showMonthlyFeeService;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showPaymentTypeService = showPaymentTypeService;
			this.showPlanTypeService = showPlanTypeService;
			this.showUserService = showUserService;
		}

	@Transactional
	public MonthlyFeeResponse run(Long id, MonthlyFeeRequest monthlyFeeRequest) {
		MonthlyFee monthlyFee = showMonthlyFeeService.find(id);
		Company company = monthlyFeeRequest.companyId() == null ? null : showCompanyService.find(monthlyFeeRequest.companyId());
		Student student = showStudentService.find(monthlyFeeRequest.studentId());
		PaymentType paymentType = showPaymentTypeService.find(monthlyFeeRequest.paymentTypeId());
		PlanType planType = showPlanTypeService.find(monthlyFeeRequest.planTypeId());
		User user = monthlyFeeRequest.userId() == null ? null : showUserService.find(monthlyFeeRequest.userId());

		fill(monthlyFee, monthlyFeeRequest, company, student, paymentType, planType, user);

		return MonthlyFeeResponse.from(monthlyFeeRepository.saveAndFlush(monthlyFee));
	}

	static void fill(
		MonthlyFee monthlyFee,
		MonthlyFeeRequest monthlyFeeRequest,
		Company company,
		Student student,
		PaymentType paymentType,
		PlanType planType,
		User user
	) {
		LocalDate startDate = monthlyFeeRequest.startDate();
		LocalDate endDate = monthlyFeeRequest.endDate() != null
				? monthlyFeeRequest.endDate()
				: (planType.getPeriodDays() == null ? null : startDate.plusDays(planType.getPeriodDays()));

		BigDecimal fullPayment = monthlyFeeRequest.fullPayment() != null
				? monthlyFeeRequest.fullPayment()
				: planType.getAmountBase();

		if (endDate == null || fullPayment == null) {
			throw new ResponseStatusException(
					HttpStatus.BAD_REQUEST,
					"Informe endDate e fullPayment, ou use um plano com periodDays e amountBase.");
		}

		if (endDate.isBefore(startDate)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "endDate não pode ser anterior a startDate.");
		}

		monthlyFee.setStartDate(startDate);
		monthlyFee.setEndDate(endDate);
		monthlyFee.setFullPayment(fullPayment);
		monthlyFee.setDiscountPayment(monthlyFeeRequest.discountPayment());
		monthlyFee.setDatePayment(monthlyFeeRequest.datePayment());

		monthlyFee.setAmountPaid(monthlyFeeRequest.amountPaid() != null || monthlyFeeRequest.datePayment() == null
				? monthlyFeeRequest.amountPaid()
				: netAmount(monthlyFee));

		if (monthlyFeeRequest.status() != null) {
			monthlyFee.setStatus(monthlyFeeRequest.status());
		} else if (monthlyFeeRequest.datePayment() != null) {
			monthlyFee.setStatus("paid");
		}

		monthlyFee.setStudent(student);
		monthlyFee.setPaymentType(paymentType);
		monthlyFee.setPlanType(planType);
		monthlyFee.setUser(user);
		monthlyFee.setCompany(company);
	}

	static BigDecimal netAmount(MonthlyFee monthlyFee) {
		BigDecimal discount = monthlyFee.getDiscountPayment() == null ? BigDecimal.ZERO : monthlyFee.getDiscountPayment();

		return monthlyFee.getFullPayment().subtract(discount);
	}
}
