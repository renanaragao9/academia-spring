package br.com.academia.backend.seed;

import br.com.academia.backend.entity.Assessment;
import br.com.academia.backend.entity.AssessmentItem;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.EquipmentType;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.entity.Expense;
import br.com.academia.backend.entity.ExpenseType;
import br.com.academia.backend.entity.MeasurementType;
import br.com.academia.backend.entity.MonthlyFee;
import br.com.academia.backend.entity.MuscleGroup;
import br.com.academia.backend.entity.PaymentType;
import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.entity.PlanType;
import br.com.academia.backend.entity.Role;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.entity.TrainingDivision;
import br.com.academia.backend.entity.TrainingExercise;
import br.com.academia.backend.entity.TrainingSheet;
import br.com.academia.backend.entity.TrainingSheetDivision;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.PermissionRepository;
import br.com.academia.backend.repository.UserRepository;

import jakarta.persistence.EntityManager;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.BiFunction;

@Component
@Order(2)
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DevSeeder implements ApplicationRunner {

	private static final int TOTAL = 10;

	private final EntityManager entityManager;

	private final UserRepository userRepository;

	private final PermissionRepository permissionRepository;

	private final PasswordEncoder passwordEncoder;

	private final String email;

	private final String password;

	public DevSeeder(
			EntityManager entityManager,
			UserRepository userRepository,
			PermissionRepository permissionRepository,
			PasswordEncoder passwordEncoder,
			@Value("${app.seed.email}") String email,
			@Value("${app.seed.password}") String password
		) {
			this.entityManager = entityManager;
			this.userRepository = userRepository;
			this.permissionRepository = permissionRepository;
			this.passwordEncoder = passwordEncoder;
			this.email = email;
			this.password = password;
		}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		if (email.isBlank() || password.isBlank() || userRepository.existsByEmailIgnoreCase(email)) {
			return;
		}

		LocalDate today = LocalDate.now();
		String encoded = passwordEncoder.encode(password);

		Company company = new Company();
		company.setName("FiqueFino");
		company.setSlug("fiquefino");
		company.setEmail(email);
		entityManager.persist(company);

		Configuration configuration = new Configuration();
		configuration.setName("FiqueFino");
		configuration.setEmail(email);
		configuration.setPhone("(85) 3000-0000");
		configuration.setCity("Fortaleza");
		configuration.setState("CE");
		configuration.setCompany(company);
		entityManager.persist(configuration);

		List<Permission> permissions = permissionRepository.findAll();
		List<Role> roles = create(List.of("Administrador", "Gerente", "Professor", "Recepcionista", "Financeiro",
				"Avaliador", "Estagiário", "Consultor", "Supervisor", "Visitante"), (name, i) -> {
			Role role = new Role();
			role.setName(name);
			role.setCompany(company);
			role.setPermissions(new HashSet<>(i == 0 ? permissions
					: permissions.stream().filter(permission -> permission.getCode().endsWith(".view")).toList()));
			return role;
		});

		List<User> users = create(List.of("Renan Aragão", "Bruna Lima", "Carlos Souza", "Daniela Rocha", "Eduardo Alves",
				"Fernanda Melo", "Gustavo Nunes", "Helena Costa", "Igor Martins", "Juliana Freitas"), (name, i) -> {
			User user = new User();
			user.setName(name);
			user.setEmail(i == 0 ? email.toLowerCase() : "usuario" + i + "@fiquefino.test");
			user.setPhone("(85) 98000-000" + i);
			user.setStatus(i == 9 ? "inactive" : "active");
			user.setPassword(encoded);
			user.setRole(roles.get(i));
			user.setCompany(company);
			return user;
		});
		User admin = users.get(0);

		List<Student> students = create(List.of("Ana Beatriz", "Bruno Henrique", "Camila Ferreira", "Diego Oliveira",
				"Eliane Castro", "Felipe Ramos", "Gabriela Pinto", "Henrique Barros", "Isabela Moura", "João Pedro"), (name, i) -> {
			Student student = new Student();
			student.setName(name);
			student.setCode("AL%03d".formatted(i + 1));
			student.setEmail("aluno" + (i + 1) + "@fiquefino.test");
			student.setPhone("(85) 99000-000" + i);
			student.setGender(i % 2 == 0 ? "Feminino" : "Masculino");
			student.setStatus(i == 9 ? "inactive" : "active");
			student.setActive(i != 9);
			student.setPassword(encoded);
			student.setBirthDate(today.minusYears(20 + i).minusDays(i * 17L));
			student.setEntryDate(today.minusMonths(i));
			student.setWeight(BigDecimal.valueOf(58 + i * 3L));
			student.setHeight(BigDecimal.valueOf(160 + i * 2L, 2));
			student.setResponsible(users.get(2));
			student.setCompany(company);
			return student;
		});

		List<EquipmentType> equipmentTypes = create(List.of("Barra", "Haltere", "Máquina", "Cabo e Polia", "Peso corporal",
				"Kettlebell", "Elástico", "Banco", "Anilha", "Smith"), (name, i) -> {
			EquipmentType type = new EquipmentType();
			type.setName(name);
			type.setCompany(company);
			return type;
		});

		List<MuscleGroup> muscleGroups = create(List.of("Peito", "Costas", "Ombros", "Bíceps", "Tríceps", "Pernas",
				"Glúteos", "Abdômen", "Panturrilha", "Antebraço"), (name, i) -> {
			MuscleGroup group = new MuscleGroup();
			group.setName(name);
			group.setCompany(company);
			return group;
		});

		List<String> exerciseNames = List.of("Supino Reto Barra", "Remada curvada", "Desenvolvimento", "Rosca Direta Polia",
				"Tríceps Barra", "Agachamento livre", "Elevação pélvica", "Abdominal", "Panturrilha em pé", "Rosca de punho");
		List<Integer> exerciseEquipment = List.of(0, 1, 2, 3, 3, 5, 6, 7, 8, 9);
		Map<String, String[]> exerciseMedia = Map.of(
				"Supino Reto Barra", new String[] { "/exercises/images/5b50798513627f8cc7f73ad88a01a093supino.jpg",
						"/exercises/gifs/0d1c95c1bb589bb59cb2ec533400cb68supino.gif" },
				"Desenvolvimento", new String[] { "/exercises/images/3fc74e6d9496a2ba7c365b87a2183a72desenvolvimento.jpg",
						"/exercises/gifs/3fc74e6d9496a2ba7c365b87a2183a72desenvolvimento.gif" },
				"Rosca Direta Polia", new String[] { "/exercises/images/a278f17cd277d291e24bd66110b2caa8rosca-direta-polia.png",
						"/exercises/gifs/6e56509f3fdc77a6df4563a9f824d962rosca-direta-polia.gif" },
				"Tríceps Barra", new String[] { "/exercises/images/4ed8f1d19f9eb6d5b3bd55589166558ctriceps-barra.jpg",
						"/exercises/gifs/7583fe817a320a7cb19f35b9fcc36dcatriceps-barra.gif" },
				"Abdominal", new String[] { "/exercises/images/d7d71f6e28518f3d756ab6cf97c26936abdominal.jpg",
						"/exercises/gifs/d7d71f6e28518f3d756ab6cf97c26936abdominal.gif" },
				"Panturrilha em pé", new String[] { "/exercises/images/b6075c89818d48900196101882be596dpanturrilha-em-pe.jpg",
						"/exercises/gifs/b6075c89818d48900196101882be596dpanturrilha-em-pe.gif" },
				"Rosca de punho", new String[] { "/exercises/images/7e14cd7b74c976986f0d84570bb501d7rosca-de-punho.jpg",
						"/exercises/gifs/7e14cd7b74c976986f0d84570bb501d7rosca-de-punho.gif" });
		List<Exercise> exercises = create(exerciseNames, (name, i) -> {
			Exercise exercise = new Exercise();
			exercise.setName(name);
			exercise.setEquipmentType(equipmentTypes.get(exerciseEquipment.get(i)));
			exercise.setMuscleGroup(muscleGroups.get(i));
			if (exerciseMedia.containsKey(name)) {
				exercise.setImagePath(exerciseMedia.get(name)[0]);
				exercise.setGifPath(exerciseMedia.get(name)[1]);
			}
			exercise.setCompany(company);
			return exercise;
		});

		List<MeasurementType> measurementTypes = create(List.of("Peso", "Altura", "Percentual de gordura", "Braço",
				"Peito", "Cintura", "Quadril", "Coxa", "Panturrilha", "IMC"), (name, i) -> {
			MeasurementType type = new MeasurementType();
			type.setName(name);
			type.setCompany(company);
			return type;
		});

		List<PaymentType> paymentTypes = create(List.of("Pix", "Dinheiro", "Cartão de crédito", "Cartão de débito",
				"Boleto", "Transferência", "Cheque", "Carteira digital", "Débito automático", "Permuta"), (name, i) -> {
			PaymentType type = new PaymentType();
			type.setName(name);
			type.setCompany(company);
			return type;
		});

		List<PlanType> planTypes = create(List.of("Diária", "Semanal", "Quinzenal", "Mensal", "Bimestral", "Trimestral",
				"Quadrimestral", "Semestral", "Anual", "Estudante"), (name, i) -> {
			PlanType type = new PlanType();
			type.setName(name);
			type.setPeriodDays(new short[] { 1, 7, 15, 30, 60, 90, 120, 180, 365, 30 }[i]);
			type.setAmountBase(BigDecimal.valueOf(new int[] { 20, 50, 70, 100, 190, 270, 350, 500, 900, 80 }[i]));
			type.setCompany(company);
			return type;
		});

		List<ExpenseType> expenseTypes = create(List.of("Aluguel", "Energia", "Água", "Internet", "Salários",
				"Manutenção", "Limpeza", "Marketing", "Equipamentos", "Impostos"), (name, i) -> {
			ExpenseType type = new ExpenseType();
			type.setName(name);
			type.setCompany(company);
			return type;
		});

		create(expenseTypes, (expenseType, i) -> {
			Expense expense = new Expense();
			expense.setType(i % 2 == 0 ? "fixed" : "variable");
			expense.setStatus(i < 4 ? "paid" : i == 9 ? "canceled" : "pending");
			expense.setDescription(expenseType.getName() + " do mês");
			expense.setDateMaturity(today.plusDays(i * 3L - 12));
			expense.setTotalAmount(BigDecimal.valueOf(150 + i * 120L));
			if ("paid".equals(expense.getStatus())) {
				expense.setDatePayment(expense.getDateMaturity());
				expense.setAmountPaid(expense.getTotalAmount());
			}
			expense.setExpenseType(expenseType);
			expense.setUser(admin);
			expense.setCompany(company);
			return expense;
		});

		create(students, (student, i) -> {
			PlanType planType = planTypes.get(3);
			MonthlyFee fee = new MonthlyFee();
			fee.setStartDate(today.minusDays(i * 8L));
			fee.setEndDate(fee.getStartDate().plusDays(planType.getPeriodDays()));
			fee.setDueDate(fee.getStartDate());
			fee.setFullPayment(planType.getAmountBase());
			if (i < 4) {
				fee.setStatus("paid");
				fee.setDatePayment(fee.getStartDate());
				fee.setAmountPaid(planType.getAmountBase());
			}
			fee.setStudent(student);
			fee.setPaymentType(paymentTypes.get(i));
			fee.setPlanType(planType);
			fee.setUser(admin);
			fee.setCompany(company);
			return fee;
		});

		List<TrainingDivision> divisions = create(List.of("Treino A", "Treino B", "Treino C", "Treino D", "Treino E",
				"Superior", "Inferior", "Full body", "Cardio", "Mobilidade"), (name, i) -> {
			TrainingDivision division = new TrainingDivision();
			division.setName(name);
			division.setCompany(company);
			return division;
		});

		create(students, (student, i) -> {
			TrainingSheet sheet = new TrainingSheet();
			sheet.setName("Ficha de " + student.getName());
			sheet.setStartDate(today.minusDays(i * 10L));
			sheet.setEndDate(sheet.getStartDate().plusDays(60));
			sheet.setStudent(student);
			sheet.setCreatedBy(admin);
			sheet.setCompany(company);
			entityManager.persist(sheet);

			for (int d = 0; d < 2; d++) {
				TrainingSheetDivision sheetDivision = new TrainingSheetDivision();
				sheetDivision.setTrainingSheet(sheet);
				sheetDivision.setTrainingDivision(divisions.get((i + d) % TOTAL));
				sheetDivision.setOrder((short) (d + 1));
				entityManager.persist(sheetDivision);

				for (int e = 0; e < 3; e++) {
					TrainingExercise trainingExercise = new TrainingExercise();
					trainingExercise.setTrainingSheetDivision(sheetDivision);
					trainingExercise.setExercise(exercises.get((i + d * 3 + e) % TOTAL));
					trainingExercise.setLoad(BigDecimal.valueOf(10 + e * 5L));
					trainingExercise.setRestSeconds((short) 60);
					trainingExercise.setOrder((short) (e + 1));
					entityManager.persist(trainingExercise);
				}
			}

			return sheet;
		});

		create(students, (student, i) -> {
			Assessment assessment = new Assessment();
			assessment.setName("Avaliação de " + student.getName());
			assessment.setStartDate(today.minusDays(i * 12L));
			assessment.setEndDate(assessment.getStartDate().plusDays(90));
			assessment.setStudent(student);
			assessment.setCreatedBy(admin);
			assessment.setCompany(company);
			entityManager.persist(assessment);

			BigDecimal[] values = { student.getWeight(), student.getHeight(), BigDecimal.valueOf(18 + i) };
			String[] units = { "kg", "m", "%" };

			for (int m = 0; m < values.length; m++) {
				AssessmentItem item = new AssessmentItem();
				item.setAssessment(assessment);
				item.setMeasurementType(measurementTypes.get(m));
				item.setValue(values[m]);
				item.setUnit(units[m]);
				item.setOrder(m + 1);
				entityManager.persist(item);
			}

			return assessment;
		});
	}

	private <S, T> List<T> create(List<S> sources, BiFunction<S, Integer, T> build) {
		List<T> created = new ArrayList<>();

		for (int i = 0; i < sources.size(); i++) {
			T entity = build.apply(sources.get(i), i);

			if (!entityManager.contains(entity)) {
				entityManager.persist(entity);
			}

			created.add(entity);
		}

		return created;
	}
}
