package br.com.academia.backend.service.appstudent;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

import br.com.academia.backend.dto.resources.AppStudentResponse;
import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.repository.MonthlyFeeRepository;
import br.com.academia.backend.repository.PlanTypeRepository;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import br.com.academia.backend.service.exercise.ExerciseMediaService;
import br.com.academia.backend.service.landing.LandingSettingsMapper;
import br.com.academia.backend.service.student.StudentPhotoService;
import br.com.academia.backend.service.tablet.TabletMediaService;
import br.com.academia.backend.service.tablet.TabletStudentAssembler;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AppStudentService {

	static final String MEDIA = "/aluno/bff/";

	private final AppStudentAuthService auth;

	private final TabletStudentAssembler assembler;

	private final TabletMediaService media;

	private final StudentPhotoService studentPhotoService;

	private final ConfigurationRepository configurationRepository;

	private final PlanTypeRepository planTypeRepository;

	private final LandingSettingsMapper landingSettings;

	private final MonthlyFeeRepository monthlyFeeRepository;

	public AppStudentService(
			AppStudentAuthService auth,
			TabletStudentAssembler assembler,
			TabletMediaService media,
			StudentPhotoService studentPhotoService,
			ConfigurationRepository configurationRepository,
			PlanTypeRepository planTypeRepository,
			LandingSettingsMapper landingSettings,
			MonthlyFeeRepository monthlyFeeRepository
	) {
		this.auth = auth;
		this.assembler = assembler;
		this.media = media;
		this.studentPhotoService = studentPhotoService;
		this.configurationRepository = configurationRepository;
		this.planTypeRepository = planTypeRepository;
		this.landingSettings = landingSettings;
		this.monthlyFeeRepository = monthlyFeeRepository;
	}

	public AppStudentResponse show(String token) {
		Student student = auth.require(token);

		return new AppStudentResponse(student.getEmail(), student.getPhone(), company(student.getCompany()), assembler.assemble(student, MEDIA), payments(monthlyFeeRepository.findByStudentId(student.getId()), LocalDate.now()), assembler.pastSheets(student, MEDIA));
	}

	public PhotoStorage.Photo logo(String token) {
		return media.logo(auth.require(token).getCompany());
	}

	public PhotoStorage.Photo photo(String token) {
		return studentPhotoService.download(auth.require(token).getId());
	}

	public void uploadPhoto(String token, MultipartFile file) {
		studentPhotoService.upload(auth.require(token).getId(), file);
	}

	public void deletePhoto(String token) {
		studentPhotoService.delete(auth.require(token).getId());
	}

	public ExerciseMediaService.Media exercise(String token, Long id, ExerciseMediaKind kind) {
		return media.exercise(auth.require(token), id, kind);
	}

	static List<AppStudentResponse.Payment> payments(List<MonthlyFee> fees, LocalDate today) {
		return fees.stream()
				.filter(fee -> !"canceled".equals(fee.getStatus()))
				.sorted(Comparator.comparing(MonthlyFee::getDueDate).reversed())
				.map(fee -> new AppStudentResponse.Payment(
						fee.getId(),
						fee.getPlanType().getName(),
						fee.getPaymentType().getName(),
						fee.getStatus(),
						"pending".equals(fee.getStatus()) && fee.getDueDate().isBefore(today),
						fee.getStartDate(),
						fee.getEndDate(),
						fee.getDueDate(),
						fee.getDatePayment(),
						amount(fee)))
				.toList();
	}

	private static BigDecimal amount(MonthlyFee fee) {
		if ("paid".equals(fee.getStatus()) && fee.getAmountPaid() != null) {
			return fee.getAmountPaid();
		}

		return fee.getDiscountPayment() == null ? fee.getFullPayment() : fee.getFullPayment().subtract(fee.getDiscountPayment());
	}

	private PublicCompanyResponse company(Company company) {
		Configuration configuration = configurationRepository.findFirstByCompanyIdOrderById(company.getId()).orElseGet(() -> {
			Configuration empty = new Configuration();
			empty.setName(company.getName());

			return empty;
		});
		List<PlanType> plans = planTypeRepository.findByCompanyIdOrderByPeriodDaysAscNameAsc(company.getId()).stream().filter(PlanType::isActive).toList();

		return PublicCompanyResponse.from(company, configuration, landingSettings.read(configuration).withoutHidden(), plans, true);
	}
}
