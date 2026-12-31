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
public class StoreMonthlyFeeService {

	private final MonthlyFeeRepository monthlyFeeRepository;

	private final ShowCompanyService showCompanyService;

	private final ShowStudentService showStudentService;

	private final ShowPaymentTypeService showPaymentTypeService;

	private final ShowPlanTypeService showPlanTypeService;

	private final ShowUserService showUserService;

	public StoreMonthlyFeeService(
			MonthlyFeeRepository monthlyFeeRepository,
			ShowCompanyService showCompanyService,
			ShowStudentService showStudentService,
			ShowPaymentTypeService showPaymentTypeService,
			ShowPlanTypeService showPlanTypeService,
			ShowUserService showUserService
		) {
			this.monthlyFeeRepository = monthlyFeeRepository;
			this.showCompanyService = showCompanyService;
			this.showStudentService = showStudentService;
			this.showPaymentTypeService = showPaymentTypeService;
			this.showPlanTypeService = showPlanTypeService;
			this.showUserService = showUserService;
		}

	@Transactional
	public MonthlyFeeResponse run(MonthlyFeeRequest monthlyFeeRequest) {
		Company company = monthlyFeeRequest.companyId() == null ? null : showCompanyService.find(monthlyFeeRequest.companyId());
		Student student = showStudentService.find(monthlyFeeRequest.studentId());
		PaymentType paymentType = showPaymentTypeService.find(monthlyFeeRequest.paymentTypeId());
		PlanType planType = showPlanTypeService.find(monthlyFeeRequest.planTypeId());
		User user = showUserService.current();

		MonthlyFee monthlyFee = new MonthlyFee();
		UpdateMonthlyFeeService.fill(monthlyFee, monthlyFeeRequest, company, student, paymentType, planType, user);

		UpdateMonthlyFeeService.ensureNoOverlap(monthlyFeeRepository, monthlyFee);
		return MonthlyFeeResponse.from(monthlyFeeRepository.saveAndFlush(monthlyFee));
	}
}
