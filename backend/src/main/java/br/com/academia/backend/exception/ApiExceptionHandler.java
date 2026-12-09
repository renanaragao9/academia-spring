package br.com.academia.backend.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

	@ExceptionHandler(NotFoundException.class)
	public ProblemDetail notFound(NotFoundException e) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ProblemDetail conflict(DataIntegrityViolationException e, HttpServletRequest request) {
		String detail = "DELETE".equals(request.getMethod())
				? "O seu registro não pode ser removido, pois está sendo utilizado em outro local."
				: "Já existe um registro com esses dados.";

		return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, detail);
	}
}
