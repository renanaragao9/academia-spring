package br.com.academia.backend.service.monthlyfee;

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

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
		if (monthlyFeeRequest.status() != null) {
			monthlyFee.setStatus(monthlyFeeRequest.status());
		}
		monthlyFee.setDatePayment(monthlyFeeRequest.datePayment());
		monthlyFee.setStartDate(monthlyFeeRequest.startDate());
		monthlyFee.setEndDate(monthlyFeeRequest.endDate());
		monthlyFee.setFullPayment(monthlyFeeRequest.fullPayment());
		monthlyFee.setDiscountPayment(monthlyFeeRequest.discountPayment());
		monthlyFee.setAmountPaid(monthlyFeeRequest.amountPaid());
		monthlyFee.setStudent(student);
		monthlyFee.setPaymentType(paymentType);
		monthlyFee.setPlanType(planType);
		monthlyFee.setUser(user);
		monthlyFee.setCompany(company);
	}
}
