package br.com.academia.backend.service.monthlyfee;

import java.util.Set;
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

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UpdateMonthlyFeeService {

	private static final Set<String> STATUSES = Set.of("pending", "paid", "canceled");

	private final MonthlyFeeRepository monthlyFeeRepository;

	private final ShowMonthlyFeeService showMonthlyFeeService;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowPaymentTypeService showPaymentTypeService;

	private final ShowPlanTypeService showPlanTypeService;

	public UpdateMonthlyFeeService(
			MonthlyFeeRepository monthlyFeeRepository,
			ShowMonthlyFeeService showMonthlyFeeService,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowPaymentTypeService showPaymentTypeService,
			ShowPlanTypeService showPlanTypeService
		) {
			this.monthlyFeeRepository = monthlyFeeRepository;
			this.showMonthlyFeeService = showMonthlyFeeService;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showPaymentTypeService = showPaymentTypeService;
			this.showPlanTypeService = showPlanTypeService;
		}

	@Transactional
	public MonthlyFeeResponse run(Long id, MonthlyFeeRequest monthlyFeeRequest) {
		MonthlyFee monthlyFee = showMonthlyFeeService.find(id);
		Company company = monthlyFeeRequest.companyId() == null ? null : showCompanyService.find(monthlyFeeRequest.companyId());
		Student student = showStudentService.find(monthlyFeeRequest.studentId());
		PaymentType paymentType = showPaymentTypeService.find(monthlyFeeRequest.paymentTypeId());
		PlanType planType = showPlanTypeService.find(monthlyFeeRequest.planTypeId());
		fill(monthlyFee, monthlyFeeRequest, company, student, paymentType, planType, monthlyFee.getUser());

		ensureNoOverlap(monthlyFeeRepository, monthlyFee);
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

		String status = monthlyFeeRequest.status() != null
				? monthlyFeeRequest.status()
				: monthlyFeeRequest.datePayment() != null ? "paid" : monthlyFee.getStatus();
		if (!STATUSES.contains(status)) {
			throw badRequest("Situação inválida. Use pending, paid ou canceled.");
		}

		monthlyFee.setStartDate(startDate);
		monthlyFee.setEndDate(endDate);
		monthlyFee.setDueDate(monthlyFeeRequest.dueDate() != null
				? monthlyFeeRequest.dueDate()
				: monthlyFee.getDueDate() != null ? monthlyFee.getDueDate() : startDate);
		monthlyFee.setFullPayment(fullPayment);
		monthlyFee.setDiscountPayment(monthlyFeeRequest.discountPayment());
		if (netAmount(monthlyFee).signum() < 0) {
			throw badRequest("O desconto não pode ser maior que o valor.");
		}
		if ("paid".equals(status)) {
			registerPayment(monthlyFee, monthlyFeeRequest.datePayment(), monthlyFeeRequest.amountPaid());
		} else {
			if (monthlyFeeRequest.datePayment() != null || monthlyFeeRequest.amountPaid() != null) {
				throw badRequest("Pagamento só pode ser informado em mensalidade paga.");
			}
			monthlyFee.setDatePayment(null);
			monthlyFee.setAmountPaid(null);
			monthlyFee.setStatus(status);
		}
		monthlyFee.setStudent(student);
		monthlyFee.setPaymentType(paymentType);
		monthlyFee.setPlanType(planType);
		monthlyFee.setUser(user);
		if (company != null) {
			monthlyFee.setCompany(company);
		}
	}

	static void registerPayment(MonthlyFee monthlyFee, LocalDate datePayment, BigDecimal amountPaid) {
		BigDecimal net = netAmount(monthlyFee);
		BigDecimal amount = amountPaid != null ? amountPaid : net;
		if (amount.compareTo(net) < 0) {
			throw badRequest("Valor pago menor que o devido. Para cobrar menos, use o desconto.");
		}
		monthlyFee.setDatePayment(datePayment != null ? datePayment : LocalDate.now());
		monthlyFee.setAmountPaid(amount);
		monthlyFee.setStatus("paid");
	}

	static void ensureNoOverlap(MonthlyFeeRepository monthlyFeeRepository, MonthlyFee monthlyFee) {
		if ("canceled".equals(monthlyFee.getStatus())) {
			return;
		}
		boolean overlaps = monthlyFeeRepository.findByStudentId(monthlyFee.getStudent().getId()).stream()
				.filter(other -> !other.getId().equals(monthlyFee.getId()))
				.filter(other -> !"canceled".equals(other.getStatus()))
				.filter(other -> other.getPlanType().getId().equals(monthlyFee.getPlanType().getId()))
				.anyMatch(other -> other.getStartDate().equals(monthlyFee.getStartDate())
						|| other.getStartDate().isBefore(monthlyFee.getEndDate()) && monthlyFee.getStartDate().isBefore(other.getEndDate()));
		if (overlaps) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "O aluno já tem mensalidade desse plano nesse período.");
		}
	}

	private static ResponseStatusException badRequest(String message) {
		return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
	}

	static BigDecimal netAmount(MonthlyFee monthlyFee) {
		BigDecimal discount = monthlyFee.getDiscountPayment() == null ? BigDecimal.ZERO : monthlyFee.getDiscountPayment();

		return monthlyFee.getFullPayment().subtract(discount);
	}
}
