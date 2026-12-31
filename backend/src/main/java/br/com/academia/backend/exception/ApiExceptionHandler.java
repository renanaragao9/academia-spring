package br.com.academia.backend.exception;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {

	private static final String TOO_LONG = "22001";

	@ExceptionHandler(NotFoundException.class)
	public ProblemDetail notFound(NotFoundException e) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
	}

	@ExceptionHandler(ResponseStatusException.class)
	public ProblemDetail status(ResponseStatusException e) {
		return ProblemDetail.forStatusAndDetail(e.getStatusCode(), e.getReason());
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ProblemDetail validation(MethodArgumentNotValidException e) {
		Map<String, List<String>> errors = new LinkedHashMap<>();
		e.getBindingResult().getFieldErrors()
				.forEach(fieldError -> errors.computeIfAbsent(fieldError.getField(), field -> new ArrayList<>()).add(fieldError.getDefaultMessage()));

		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Dados inválidos.");
		problem.setProperty("errors", errors);

		return problem;
	}

	@ExceptionHandler({ HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class })
	public ProblemDetail unreadable(Exception e) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Dados inválidos.");
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ProblemDetail conflict(DataIntegrityViolationException e, HttpServletRequest request) {
		if (e.getMostSpecificCause() instanceof SQLException sql && TOO_LONG.equals(sql.getSQLState())) {
			return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Um dos campos passou do tamanho permitido.");
		}

		String detail = "DELETE".equals(request.getMethod())
				? "O seu registro não pode ser removido, pois está sendo utilizado em outro local."
				: conflictMessage(e.getMostSpecificCause().getMessage());

		return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, detail);
	}

	private static String conflictMessage(String cause) {
		return cause != null && cause.contains("users_company_id_email_key")
				? "Este e-mail já foi usado por outro usuário da academia."
				: cause != null && cause.contains("roles_company_id_name_key")
				? "Já existe um perfil com esse nome."
				: "Já existe um registro com esses dados.";
	}
}
