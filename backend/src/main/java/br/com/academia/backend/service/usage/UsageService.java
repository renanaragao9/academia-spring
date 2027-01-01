package br.com.academia.backend.service.usage;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import br.com.academia.backend.dto.requests.UsageRequest;
import br.com.academia.backend.dto.resources.UsageReportResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UsageService {

	private static final String SUMS = """
			count(*) FILTER (WHERE e.type = 'VIEW') AS views,
			count(*) FILTER (WHERE e.type = 'CLICK') AS clicks,
			coalesce(sum(e.seconds), 0) AS seconds""";

	private final JdbcTemplate jdbc;

	public UsageService(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	@Transactional
	public void store(UsageRequest request) {
		AuthenticatedUser user = user();
		Timestamp now = Timestamp.valueOf(LocalDateTime.now());

		jdbc.batchUpdate(
				"INSERT INTO usage_events (company_id, user_id, type, path, label, seconds, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
				request.events().stream()
						.map(event -> new Object[] { user.companyId(), user.id(), event.type(), event.path(), event.label(), "TIME".equals(event.type()) ? event.seconds() : 0, now })
						.toList());
	}

	@Transactional(readOnly = true)
	public UsageReportResponse report(LocalDate from, LocalDate to, Long userId) {
		if (to.isBefore(from) || from.plusYears(1).isBefore(to)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um período de até um ano.");
		}

		Filter period = filter(from, to, null);
		Filter selected = filter(from, to, userId);

		return new UsageReportResponse(
				totals(selected),
				screens(selected),
				query(selected, "SELECT u.id, u.name, " + SUMS + ", max(e.created_at) AS last_at", "GROUP BY u.id, u.name ORDER BY seconds DESC, views DESC",
						(row, index) -> new UsageReportResponse.UserUsage(row.getLong("id"), row.getString("name"), row.getLong("views"), row.getLong("clicks"), row.getLong("seconds"), row.getTimestamp("last_at").toLocalDateTime())),
				query(selected, "SELECT e.label, e.path, count(*) AS clicks, count(DISTINCT e.user_id) AS users", "AND e.type = 'CLICK' GROUP BY e.label, e.path ORDER BY clicks DESC, e.label LIMIT 50",
						(row, index) -> new UsageReportResponse.Button(row.getString("label"), row.getString("path"), row.getLong("clicks"), row.getLong("users"))),
				query(selected, "SELECT cast(e.created_at AS date) AS day, " + SUMS, "GROUP BY day ORDER BY day",
						(row, index) -> new UsageReportResponse.Day(row.getDate("day").toLocalDate(), row.getLong("views"), row.getLong("seconds"))),
				query(selected, "SELECT cast(extract(hour FROM e.created_at) AS integer) AS hour, count(*) AS views", "AND e.type = 'VIEW' GROUP BY hour ORDER BY hour",
						(row, index) -> new UsageReportResponse.Hour(row.getInt("hour"), row.getLong("views"))),
				query(selected, "SELECT u.name, e.path, e.created_at", "AND e.type = 'VIEW' ORDER BY e.created_at DESC, e.id DESC LIMIT 50",
						(row, index) -> new UsageReportResponse.Access(row.getString("name"), row.getString("path"), row.getTimestamp("created_at").toLocalDateTime())),
				query(period, "SELECT DISTINCT u.id, u.name", "ORDER BY u.name",
						(row, index) -> new UsageReportResponse.Person(row.getLong("id"), row.getString("name"))));
	}

	private UsageReportResponse.Totals totals(Filter filter) {
		return query(filter, "SELECT " + SUMS + ", count(DISTINCT e.user_id) AS users", "",
				(row, index) -> new UsageReportResponse.Totals(row.getLong("views"), row.getLong("clicks"), row.getLong("seconds"), row.getLong("users"))).get(0);
	}

	private List<UsageReportResponse.Screen> screens(Filter filter) {
		Map<String, List<UsageReportResponse.Visitor>> visitors = new LinkedHashMap<>();
		query(filter, "SELECT e.path, u.name, " + SUMS, "AND e.type <> 'CLICK' GROUP BY e.path, u.id, u.name ORDER BY views DESC, seconds DESC",
				(row, index) -> visitors.computeIfAbsent(row.getString("path"), path -> new ArrayList<>())
						.add(new UsageReportResponse.Visitor(row.getString("name"), row.getLong("views"), row.getLong("seconds"))));

		return visitors.entrySet().stream()
				.map(entry -> new UsageReportResponse.Screen(
						entry.getKey(),
						entry.getValue().stream().mapToLong(UsageReportResponse.Visitor::views).sum(),
						entry.getValue().stream().mapToLong(UsageReportResponse.Visitor::seconds).sum(),
						entry.getValue()))
				.sorted((left, right) -> Long.compare(right.views(), left.views()))
				.toList();
	}

	private <T> List<T> query(Filter filter, String select, String tail, RowMapper<T> mapper) {
		return jdbc.query(select + " FROM usage_events e JOIN users u ON u.id = e.user_id WHERE " + filter.where() + " " + tail, mapper, filter.params().toArray());
	}

	private Filter filter(LocalDate from, LocalDate to, Long userId) {
		AuthenticatedUser user = user();
		StringBuilder where = new StringBuilder("e.created_at >= ? AND e.created_at < ?");
		List<Object> params = new ArrayList<>(List.of(Timestamp.valueOf(from.atStartOfDay()), Timestamp.valueOf(to.plusDays(1).atStartOfDay())));

		if (user.companyId() != null) {
			where.append(" AND e.company_id = ?");
			params.add(user.companyId());
		} else if (!user.superAdmin()) {
			where.append(" AND e.company_id IS NULL");
		}
		if (userId != null) {
			where.append(" AND e.user_id = ?");
			params.add(userId);
		}

		return new Filter(where.toString(), params);
	}

	private static AuthenticatedUser user() {
		return CurrentUser.get().orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Não autenticado."));
	}

	private record Filter(String where, List<Object> params) {
	}
}
