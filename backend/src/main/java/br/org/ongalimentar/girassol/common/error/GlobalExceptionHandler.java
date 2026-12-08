package br.org.ongalimentar.girassol.common.error;

import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex, HttpServletRequest req) {
		return build(HttpStatus.NOT_FOUND, ex.getMessage(), req);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest req) {
		List<ApiError.FieldError> campos = ex.getBindingResult().getFieldErrors().stream()
				.map(fe -> new ApiError.FieldError(fe.getField(), fe.getDefaultMessage()))
				.toList();
		ApiError body = new ApiError(Instant.now(), HttpStatus.BAD_REQUEST.value(),
				HttpStatus.BAD_REQUEST.getReasonPhrase(), "Dados inválidos.", req.getRequestURI(), campos);
		return ResponseEntity.badRequest().body(body);
	}

	@ExceptionHandler(FieldValidationException.class)
	public ResponseEntity<ApiError> handleFieldValidation(FieldValidationException ex, HttpServletRequest req) {
		ApiError body = new ApiError(Instant.now(), HttpStatus.BAD_REQUEST.value(),
				HttpStatus.BAD_REQUEST.getReasonPhrase(), "Dados inválidos.", req.getRequestURI(),
				List.of(new ApiError.FieldError(ex.getField(), ex.getMessage())));
		return ResponseEntity.badRequest().body(body);
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ApiError> handleAccessDenied(AccessDeniedException ex, HttpServletRequest req) {
		return build(HttpStatus.FORBIDDEN, "Acesso negado.", req);
	}

	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<ApiError> handleResponseStatus(ResponseStatusException ex, HttpServletRequest req) {
		HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
		String message = ex.getReason() != null ? ex.getReason() : status.getReasonPhrase();
		return build(status, message, req);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ApiError> handleConflict(DataIntegrityViolationException ex, HttpServletRequest req) {
		return build(HttpStatus.CONFLICT,
				"Violação de restrição de dados (valor duplicado ou referência inválida).", req);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiError> handleGeneric(Exception ex, HttpServletRequest req) {
		log.error("Erro não tratado em {}", req.getRequestURI(), ex);
		return build(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno.", req);
	}

	private ResponseEntity<ApiError> build(HttpStatus status, String message, HttpServletRequest req) {
		ApiError body = new ApiError(Instant.now(), status.value(), status.getReasonPhrase(),
				message, req.getRequestURI(), null);
		return ResponseEntity.status(status).body(body);
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ApiError> handleMaxUploadSize(
			MaxUploadSizeExceededException ex,
			HttpServletRequest request) {

		HttpStatus status = HttpStatus.PAYLOAD_TOO_LARGE;
		String mensagem = "O arquivo deve ter no máximo 10 MB.";

		ApiError error = new ApiError(
			Instant.now(),
			status.value(),
			status.getReasonPhrase(),
			mensagem,
			request.getRequestURI(),
			List.of(new ApiError.FieldError("arquivo", mensagem))
		);

		return ResponseEntity.status(status).body(error);
	}

	@ExceptionHandler(MissingServletRequestPartException.class)
	public ResponseEntity<ApiError> handleMissingRequestPart(
			MissingServletRequestPartException ex,
			HttpServletRequest request) {

		HttpStatus status = HttpStatus.BAD_REQUEST;
		String campo = ex.getRequestPartName();
		String mensagem = "Parte obrigatória não enviada: " + campo;

		ApiError error = new ApiError(
			Instant.now(),
			status.value(),
			status.getReasonPhrase(),
			mensagem,
			request.getRequestURI(),
			List.of(new ApiError.FieldError(campo, mensagem))
		);

		return ResponseEntity.status(status).body(error);
	}
}
