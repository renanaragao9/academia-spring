package br.com.academia.backend.service.tablet;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.dto.requests.TabletSessionRequest;
import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.dto.resources.TabletStudentResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.Tablet;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.repository.PlanTypeRepository;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.repository.TabletRepository;
import br.com.academia.backend.security.AuthThrottle;
import br.com.academia.backend.service.auth.AuthTokenService;
import br.com.academia.backend.service.checkin.CheckInService;
import br.com.academia.backend.service.landing.LandingSettingsMapper;
import br.com.academia.backend.service.studentevent.StudentEventService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TabletSessionService {

	static final int SESSION_MINUTES = 30;

	private final TabletRepository tabletRepository;

	private final ConfigurationRepository configurationRepository;

	private final PlanTypeRepository planTypeRepository;

	private final StudentRepository studentRepository;

	private final CheckInService checkInService;

	private final TabletStudentAssembler assembler;

	private final LandingSettingsMapper landingSettings;

	private final AuthThrottle authThrottle;

	private final StudentEventService studentEvents;

	public TabletSessionService(
			TabletRepository tabletRepository,
			ConfigurationRepository configurationRepository,
			PlanTypeRepository planTypeRepository,
			StudentRepository studentRepository,
			CheckInService checkInService,
			TabletStudentAssembler assembler,
			LandingSettingsMapper landingSettings,
			AuthThrottle authThrottle,
			StudentEventService studentEvents
	) {
		this.tabletRepository = tabletRepository;
		this.configurationRepository = configurationRepository;
		this.planTypeRepository = planTypeRepository;
		this.studentRepository = studentRepository;
		this.checkInService = checkInService;
		this.assembler = assembler;
		this.landingSettings = landingSettings;
		this.authThrottle = authThrottle;
		this.studentEvents = studentEvents;
	}

	@Transactional
	public PublicCompanyResponse home(String token) {
		Tablet tablet = require(token);
		tablet.setLastUsedAt(LocalDateTime.now());
		Company company = tablet.getCompany();
		Configuration configuration = configurationRepository.findFirstByCompanyIdOrderById(company.getId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Salve as configurações da academia para usar o totem."));
		LandingSettings settings = landingSettings.read(configuration).withoutHidden();
		List<PlanType> plans = planTypeRepository.findByCompanyIdOrderByPeriodDaysAscNameAsc(company.getId()).stream().filter(PlanType::isActive).toList();

		return PublicCompanyResponse.from(company, configuration, settings, plans, true);
	}

	public TabletStudentResponse enter(String token, TabletSessionRequest request) {
		Tablet tablet = require(token);
		String code = studentCode(request.code());
		Student student = authThrottle.identify(tablet.getCompany().getId(), tablet.getId(), code, () -> identify(tablet, code, request.birthDate()));
		if (!student.isActive()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Seu cadastro está inativo. Procure a recepção.");
		}

		LocalDateTime now = LocalDateTime.now();
		tablet.setStudent(student);
		tablet.setSessionExpiresAt(now.plusMinutes(SESSION_MINUTES));
		tablet.setLastUsedAt(now);
		tabletRepository.saveAndFlush(tablet);
		student.setLastAccessAt(now);
		studentRepository.saveAndFlush(student);

		return assembler.assemble(student);
	}

	public TabletStudentResponse show(String token) {
		return assembler.assemble(student(token));
	}

	public TabletStudentResponse checkIn(String token) {
		Student student = student(token);
		checkInService.store(student.getId());
		studentEvents.checkIn(student, StudentEventService.TOTEM);

		return assembler.assemble(student);
	}

	@Transactional
	public void leave(String token) {
		Tablet tablet = require(token);
		tablet.setStudent(null);
		tablet.setSessionExpiresAt(null);
	}

	public Student student(String token) {
		Tablet tablet = require(token);
		boolean isOpen = tablet.getStudent() != null && tablet.getSessionExpiresAt() != null && tablet.getSessionExpiresAt().isAfter(LocalDateTime.now());
		if (!isOpen) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sua sessão terminou. Entre de novo.");
		}

		return studentRepository.findById(tablet.getStudent().getId())
				.filter(Student::isActive)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Sua sessão terminou. Entre de novo."));
	}

	public Tablet require(String token) {
		return (token == null || token.isBlank() ? Optional.<Tablet>empty() : tabletRepository.findByTokenHash(AuthTokenService.hash(token)))
				.filter(tablet -> tablet.getCompany().getStatus() == null || "active".equals(tablet.getCompany().getStatus()))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Este totem não está ativado."));
	}

	static String studentCode(String value) {
		String code = value.trim().toUpperCase();

		return code.matches("\\d{1,5}|\\d{7,9}") ? "AL%03d".formatted(Integer.parseInt(code)) : code;
	}

	private Student identify(Tablet tablet, String code, LocalDate birthDate) {
		return studentRepository.findByCompanyIdAndCodeIgnoreCase(tablet.getCompany().getId(), code).stream()
				.filter(student -> Objects.equals(student.getBirthDate(), birthDate))
				.findFirst()
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "Código ou data de nascimento não conferem."));
	}
}
