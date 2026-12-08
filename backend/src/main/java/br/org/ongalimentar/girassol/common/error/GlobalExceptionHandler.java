package br.org.ongalimentar.girassol.common.error;

import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Além dos handlers específicos abaixo, estende {@link ResponseEntityExceptionHandler} para que
 * exceções de roteamento/HTTP do próprio Spring (rota inexistente, método não suportado, media
 * type não suportado, JSON malformado, etc.) sejam resolvidas com o status correto (4xx) e no
 * formato {@link ApiError}, em vez de caírem no catch-all genérico como 500.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex, HttpServletRequest req) {
		return build(HttpStatus.NOT_FOUND, ex.getMessage(), req);
	}

	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		List<ApiError.FieldError> campos = ex.getBindingResult().getFieldErrors().stream()
				.map(fe -> new ApiError.FieldError(fe.getField(), fe.getDefaultMessage()))
				.toList();
		ApiError body = new ApiError(Instant.now(), HttpStatus.BAD_REQUEST.value(),
				HttpStatus.BAD_REQUEST.getReasonPhrase(), "Dados inválidos.", path(request), campos);
		return handleExceptionInternal(ex, body, headers, status, request);
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ApiError> handleIllegalArgument(IllegalArgumentException ex, HttpServletRequest req) {
		return build(HttpStatus.BAD_REQUEST, ex.getMessage(), req);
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

	@Override
	protected ResponseEntity<Object> handleMaxUploadSizeExceededException(MaxUploadSizeExceededException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		String mensagem = "Arquivo excede o tamanho máximo permitido.";
		ApiError body = new ApiError(Instant.now(), HttpStatus.PAYLOAD_TOO_LARGE.value(),
				HttpStatus.PAYLOAD_TOO_LARGE.getReasonPhrase(), mensagem, path(request),
				List.of(new ApiError.FieldError("arquivo", mensagem)));
		return handleExceptionInternal(ex, body, headers, HttpStatus.PAYLOAD_TOO_LARGE, request);
	}

	@Override
	protected ResponseEntity<Object> handleMissingServletRequestPartException(
			MissingServletRequestPartException ex, HttpHeaders headers, HttpStatusCode status,
			WebRequest request) {
		String campo = ex.getRequestPartName();
		String mensagem = "Parte obrigatória não enviada: " + campo;
		ApiError body = new ApiError(Instant.now(), HttpStatus.BAD_REQUEST.value(),
				HttpStatus.BAD_REQUEST.getReasonPhrase(), mensagem, path(request),
				List.of(new ApiError.FieldError(campo, mensagem)));
		return handleExceptionInternal(ex, body, headers, HttpStatus.BAD_REQUEST, request);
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

	/**
	 * Formata no padrão {@link ApiError} as exceções de roteamento/HTTP que o
	 * {@link ResponseEntityExceptionHandler} já resolve para o status correto (404, 405, 415, 400
	 * de JSON malformado, etc.), em vez de deixá-las no {@link org.springframework.http.ProblemDetail}
	 * padrão do Spring.
	 */
	@Override
	protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
			HttpStatusCode statusCode, WebRequest request) {
		if (body instanceof ApiError) {
			return ResponseEntity.status(statusCode).headers(headers).body(body);
		}
		HttpStatus status = HttpStatus.valueOf(statusCode.value());
		String message = (ex.getMessage() != null) ? ex.getMessage() : status.getReasonPhrase();
		ApiError apiError = new ApiError(Instant.now(), status.value(), status.getReasonPhrase(),
				message, path(request), null);
		return ResponseEntity.status(statusCode).headers(headers).body(apiError);
	}

	private String path(WebRequest request) {
		return request.getDescription(false).replace("uri=", "");
	}

	private ResponseEntity<ApiError> build(HttpStatus status, String message, HttpServletRequest req) {
		ApiError body = new ApiError(Instant.now(), status.value(), status.getReasonPhrase(),
				message, req.getRequestURI(), null);
		return ResponseEntity.status(status).body(body);
	}
}
