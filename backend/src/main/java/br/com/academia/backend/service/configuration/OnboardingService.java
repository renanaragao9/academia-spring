package br.com.academia.backend.service.configuration;

import java.sql.Timestamp;
import java.time.LocalDateTime;

import br.com.academia.backend.dto.resources.OnboardingResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OnboardingService {

	private static final String PROGRESS = """
			SELECT c.onboarding_finished_at IS NOT NULL AS finished,
				EXISTS (SELECT 1 FROM configurations r WHERE r.company_id = c.id AND r.deleted_at IS NULL) AS configuration,
				EXISTS (SELECT 1 FROM plan_types r WHERE r.company_id = c.id AND r.deleted_at IS NULL AND r.is_active AND r.amount_base > 0) AS plans,
				EXISTS (SELECT 1 FROM exercises r WHERE r.company_id = c.id AND r.deleted_at IS NULL) AS exercises,
				EXISTS (SELECT 1 FROM students r WHERE r.company_id = c.id AND r.deleted_at IS NULL) AS students,
				EXISTS (SELECT 1 FROM monthly_fees r WHERE r.company_id = c.id AND r.deleted_at IS NULL) AS fees,
				EXISTS (SELECT 1 FROM training_sheets r WHERE r.company_id = c.id AND r.deleted_at IS NULL) AS sheets
			FROM companies c
			WHERE c.id = ?""";

	private final JdbcTemplate jdbc;

	public OnboardingService(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	@Transactional(readOnly = true)
	public OnboardingResponse show() {
		return jdbc.queryForObject(
				PROGRESS,
				(row, index) -> new OnboardingResponse(
						row.getBoolean("finished"),
						row.getBoolean("configuration"),
						row.getBoolean("plans"),
						row.getBoolean("exercises"),
						row.getBoolean("students"),
						row.getBoolean("fees"),
						row.getBoolean("sheets")),
				companyId());
	}

	@Transactional
	public void finish() {
		jdbc.update(
				"UPDATE companies SET onboarding_finished_at = ? WHERE id = ? AND onboarding_finished_at IS NULL",
				Timestamp.valueOf(LocalDateTime.now()),
				companyId());
	}

	private static Long companyId() {
		return CurrentUser.get()
				.map(AuthenticatedUser::companyId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Usuário sem academia."));
	}
}
