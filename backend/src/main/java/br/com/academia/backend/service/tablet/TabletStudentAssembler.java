package br.com.academia.backend.service.tablet;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import br.com.academia.backend.dto.resources.TabletStudentResponse;
import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.entity.CheckIn;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.repository.AssessmentItemRepository;
import br.com.academia.backend.repository.AssessmentRepository;
import br.com.academia.backend.repository.CheckInRepository;
import br.com.academia.backend.repository.MonthlyFeeRepository;
import br.com.academia.backend.repository.TrainingExerciseRepository;
import br.com.academia.backend.repository.TrainingSheetDivisionRepository;
import br.com.academia.backend.repository.TrainingSheetRepository;
import br.com.academia.backend.service.exercise.ExerciseMediaKind;
import jakarta.persistence.EntityNotFoundException;

import org.springframework.stereotype.Component;

@Component
public class TabletStudentAssembler {

	static final String MEDIA = "/totem/bff/";

	private static final int ASSESSMENTS = 2;

	private static final int PAST_SHEETS = 10;

	private final CheckInRepository checkInRepository;

	private final MonthlyFeeRepository monthlyFeeRepository;

	private final TrainingSheetRepository trainingSheetRepository;

	private final TrainingSheetDivisionRepository trainingSheetDivisionRepository;

	private final TrainingExerciseRepository trainingExerciseRepository;

	private final AssessmentRepository assessmentRepository;

	private final AssessmentItemRepository assessmentItemRepository;

	public TabletStudentAssembler(
			CheckInRepository checkInRepository,
			MonthlyFeeRepository monthlyFeeRepository,
			TrainingSheetRepository trainingSheetRepository,
			TrainingSheetDivisionRepository trainingSheetDivisionRepository,
			TrainingExerciseRepository trainingExerciseRepository,
			AssessmentRepository assessmentRepository,
			AssessmentItemRepository assessmentItemRepository
	) {
		this.checkInRepository = checkInRepository;
		this.monthlyFeeRepository = monthlyFeeRepository;
		this.trainingSheetRepository = trainingSheetRepository;
		this.trainingSheetDivisionRepository = trainingSheetDivisionRepository;
		this.trainingExerciseRepository = trainingExerciseRepository;
		this.assessmentRepository = assessmentRepository;
		this.assessmentItemRepository = assessmentItemRepository;
	}

	public TabletStudentResponse assemble(Student student) {
		return assemble(student, MEDIA);
	}

	public TabletStudentResponse assemble(Student student, String media) {
		Long id = student.getId();
		LocalDate today = LocalDate.now();

		return new TabletStudentResponse(
				profile(student, media),
				checkInRepository.findTop60ByStudentIdOrderByCreatedAtDesc(id).stream().map(CheckIn::getCreatedAt).toList(),
				plan(monthlyFeeRepository.findByStudentId(id), today),
				trainingSheetRepository.findByStudentId(id).stream()
						.filter(sheet -> isCurrent(sheet, today))
						.sorted(Comparator.comparing(TrainingSheet::getId).reversed())
						.map(sheet -> sheet(sheet, media))
						.toList(),
				assessmentRepository.findByStudentId(id).stream()
						.sorted(Comparator.comparing(TabletStudentAssembler::date).thenComparing(Assessment::getId).reversed())
						.limit(ASSESSMENTS)
						.map(this::assessment)
						.toList());
	}

	public List<TabletStudentResponse.Sheet> pastSheets(Student student, String media) {
		LocalDate today = LocalDate.now();

		return trainingSheetRepository.findByStudentId(student.getId()).stream()
				.filter(sheet -> isPast(sheet, today))
				.sorted(Comparator.comparing(TrainingSheet::getId).reversed())
				.limit(PAST_SHEETS)
				.map(sheet -> sheet(sheet, media))
				.toList();
	}

	static boolean isPast(TrainingSheet sheet, LocalDate today) {
		return !isCurrent(sheet, today) && (sheet.getStartDate() == null || !sheet.getStartDate().isAfter(today));
	}

	static boolean isCurrent(TrainingSheet sheet, LocalDate today) {
		return sheet.isActive()
				&& (sheet.getStartDate() == null || !sheet.getStartDate().isAfter(today))
				&& (sheet.getEndDate() == null || !sheet.getEndDate().isBefore(today));
	}

	static TabletStudentResponse.Plan plan(List<MonthlyFee> fees, LocalDate today) {
		List<MonthlyFee> valid = fees.stream().filter(fee -> !"canceled".equals(fee.getStatus())).toList();
		boolean overdue = valid.stream().anyMatch(fee -> "pending".equals(fee.getStatus()) && fee.getDueDate().isBefore(today));
		Comparator<MonthlyFee> covers = Comparator.comparing(fee -> !fee.getStartDate().isAfter(today) && !fee.getEndDate().isBefore(today));

		return valid.stream()
				.max(covers.thenComparing(MonthlyFee::getEndDate))
				.map(fee -> new TabletStudentResponse.Plan(
						fee.getPlanType().getId(),
						fee.getPlanType().getName(),
						fee.getStartDate(),
						fee.getEndDate(),
						fee.getDueDate(),
						"paid".equals(fee.getStatus()),
						overdue))
				.orElse(null);
	}

	private static TabletStudentResponse.Profile profile(Student student, String media) {
		String path = student.getImagePath();

		return new TabletStudentResponse.Profile(
				student.getName(),
				student.getCode(),
				ExerciseMediaKind.isStored(path) ? media + "photo?v=" + Integer.toHexString(path.hashCode()) : path,
				student.getGoal(),
				student.getBirthDate(),
				student.getEntryDate(),
				student.getWeight(),
				student.getHeight(),
				responsibleName(student));
	}

	private static String responsibleName(Student student) {
		try {
			return student.getResponsible() == null ? null : student.getResponsible().getName();
		} catch (EntityNotFoundException e) {
			return null;
		}
	}

	private TabletStudentResponse.Sheet sheet(TrainingSheet sheet, String media) {
		List<TrainingSheetDivision> divisions = trainingSheetDivisionRepository.findByTrainingSheetId(sheet.getId());
		Map<Long, List<TrainingExercise>> exercises = divisions.isEmpty()
				? Map.of()
				: trainingExerciseRepository.findByTrainingSheetDivisionIdIn(divisions.stream().map(TrainingSheetDivision::getId).toList()).stream()
						.collect(Collectors.groupingBy(item -> item.getTrainingSheetDivision().getId()));

		return new TabletStudentResponse.Sheet(
				sheet.getId(),
				sheet.getName(),
				sheet.getStartDate(),
				sheet.getEndDate(),
				divisions.stream()
						.sorted(Comparator.comparing(TrainingSheetDivision::getOrder))
						.map(division -> new TabletStudentResponse.Division(
								division.getId(),
								division.getTrainingDivision().getName(),
								exercises.getOrDefault(division.getId(), List.of()).stream()
										.sorted(Comparator.comparing(TrainingExercise::getOrder))
										.map(item -> exercise(item, media))
										.toList()))
						.toList());
	}

	private static TabletStudentResponse.Exercise exercise(TrainingExercise item, String media) {
		Exercise exercise = item.getExercise();

		return new TabletStudentResponse.Exercise(
				item.getId(),
				exercise.getName(),
				exercise.getDescription(),
				exercise.getMuscleGroup().getName(),
				exercise.getEquipmentType().getName(),
				mediaPath(media, exercise, ExerciseMediaKind.IMAGE, exercise.getImagePath()),
				mediaPath(media, exercise, ExerciseMediaKind.GIF, exercise.getGifPath()),
				item.getSeries(),
				item.getRepetitions(),
				item.getLoad(),
				item.getRestSeconds(),
				item.getObservation());
	}

	private static String mediaPath(String media, Exercise exercise, ExerciseMediaKind kind, String path) {
		return ExerciseMediaKind.isStored(path)
				? media + "exercises/" + exercise.getId() + "/" + kind.slug() + "?v=" + Integer.toHexString(path.hashCode())
				: path;
	}

	private TabletStudentResponse.Assessment assessment(Assessment assessment) {
		return new TabletStudentResponse.Assessment(
				assessment.getId(),
				assessment.getName(),
				date(assessment),
				assessmentItemRepository.findByAssessmentId(assessment.getId()).stream()
						.filter(item -> item.getValue() != null)
						.sorted(Comparator.comparing(AssessmentItem::getOrder, Comparator.nullsLast(Comparator.naturalOrder())))
						.map(item -> new TabletStudentResponse.Measure(item.getMeasurementType().getId(), item.getMeasurementType().getName(), item.getValue(), item.getUnit()))
						.toList());
	}

	private static LocalDate date(Assessment assessment) {
		return assessment.getStartDate() != null ? assessment.getStartDate() : assessment.getCreatedAt().toLocalDate();
	}
}
