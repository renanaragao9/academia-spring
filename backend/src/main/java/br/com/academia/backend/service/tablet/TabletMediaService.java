package br.com.academia.backend.service.tablet;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.dto.resources.TabletStudentResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.repository.ExerciseRepository;
import br.com.academia.backend.service.company.CompanyPhotoService;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import br.com.academia.backend.service.exercise.ExerciseMediaService;
import br.com.academia.backend.service.landing.LandingService;
import br.com.academia.backend.service.landing.LandingSettingsMapper;
import br.com.academia.backend.service.student.StudentPhotoService;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class TabletMediaService {

	private final TabletSessionService sessions;

	private final PhotoStorage photoStorage;

	private final StudentPhotoService studentPhotoService;

	private final ExerciseRepository exerciseRepository;

	private final ExerciseMediaService exerciseMediaService;

	private final ConfigurationRepository configurationRepository;

	private final LandingSettingsMapper landingSettings;

	public TabletMediaService(
			TabletSessionService sessions,
			PhotoStorage photoStorage,
			StudentPhotoService studentPhotoService,
			ExerciseRepository exerciseRepository,
			ExerciseMediaService exerciseMediaService,
			ConfigurationRepository configurationRepository,
			LandingSettingsMapper landingSettings
	) {
		this.sessions = sessions;
		this.photoStorage = photoStorage;
		this.studentPhotoService = studentPhotoService;
		this.exerciseRepository = exerciseRepository;
		this.exerciseMediaService = exerciseMediaService;
		this.configurationRepository = configurationRepository;
		this.landingSettings = landingSettings;
	}

	public PhotoStorage.Photo logo(String token) {
		return logo(sessions.require(token).getCompany());
	}

	public PhotoStorage.Photo logo(Company company) {
		return photoStorage.download(CompanyPhotoService.FOLDER, company.getId(), company.getLogoPath());
	}

	public PhotoStorage.Photo cover(String token) {
		Long companyId = sessions.require(token).getCompany().getId();
		String name = configurationRepository.findFirstByCompanyIdOrderById(companyId)
				.map(landingSettings::read)
				.map(LandingSettings::heroPhoto)
				.orElseThrow(() -> new NotFoundException("Photo", null));

		return photoStorage.downloadNamed(LandingService.FOLDER, companyId, name);
	}

	public PhotoStorage.Photo studentPhoto(String token) {
		return studentPhotoService.download(sessions.student(token).getId());
	}

	public TabletStudentResponse uploadStudentPhoto(String token, MultipartFile file) {
		studentPhotoService.upload(sessions.student(token).getId(), file);

		return sessions.show(token);
	}

	public ExerciseMediaService.Media exercise(String token, Long id, ExerciseMediaKind kind) {
		return exercise(sessions.student(token), id, kind);
	}

	public ExerciseMediaService.Media exercise(Student student, Long id, ExerciseMediaKind kind) {
		Exercise exercise = exerciseRepository.findById(id)
				.filter(found -> found.tenantCompanyId() == null || found.tenantCompanyId().equals(student.tenantCompanyId()))
				.orElseThrow(() -> new NotFoundException("Exercise", id));

		return exerciseMediaService.download(exercise.getId(), kind);
	}
}
