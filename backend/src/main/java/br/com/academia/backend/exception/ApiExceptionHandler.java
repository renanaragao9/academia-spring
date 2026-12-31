package br.com.academia.backend.exception;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {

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

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ProblemDetail conflict(DataIntegrityViolationException e, HttpServletRequest request) {
		String detail = "DELETE".equals(request.getMethod())
				? "O seu registro não pode ser removido, pois está sendo utilizado em outro local."
				: conflictMessage(e.getMostSpecificCause().getMessage());

		return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, detail);
	}

	private static String conflictMessage(String cause) {
		return cause != null && cause.contains("users_company_id_email_key")
				? "Este e-mail já foi usado por outro usuário da academia."
				: "Já existe um registro com esses dados.";
	}
}
