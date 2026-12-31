package com.bank.creditcard.exception;

import com.bank.creditcard.dto.ErrorResponseDTO;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Centralized REST exception handler that maps business, validation, persistence,
 * and unexpected exceptions into a consistent {@link ErrorResponseDTO} format.
 *
 * <p>Stack traces, SQL errors, and sensitive fields are never exposed in responses.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(CustomerNotFoundException.class)
	public ResponseEntity<ErrorResponseDTO> handleCustomerNotFound(
			CustomerNotFoundException ex,
			HttpServletRequest request
	) {
		return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
	}

	@ExceptionHandler(ApplicationNotFoundException.class)
	public ResponseEntity<ErrorResponseDTO> handleApplicationNotFound(
			ApplicationNotFoundException ex,
			HttpServletRequest request
	) {
		return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
	}

	@ExceptionHandler(InvalidCardException.class)
	public ResponseEntity<ErrorResponseDTO> handleInvalidCard(
			InvalidCardException ex,
			HttpServletRequest request
	) {
		return buildResponse(ex.getStatus(), ex.getMessage(), request, null);
	}

	@ExceptionHandler({
			InvalidPinException.class,
			InvalidDocumentException.class,
			InvalidEmailException.class,
			IllegalArgumentException.class
	})
	public ResponseEntity<ErrorResponseDTO> handleBadRequest(
			RuntimeException ex,
			HttpServletRequest request
	) {
		return buildResponse(HttpStatus.BAD_REQUEST, ex.getMessage(), request, null);
	}

	@ExceptionHandler(DuplicateApplicationException.class)
	public ResponseEntity<ErrorResponseDTO> handleDuplicateApplication(
			DuplicateApplicationException ex,
			HttpServletRequest request
	) {
		return buildResponse(HttpStatus.CONFLICT, ex.getMessage(), request, null);
	}

	@ExceptionHandler(UnsupportedCreditScoreException.class)
	public ResponseEntity<ErrorResponseDTO> handleUnsupportedCreditScore(
			UnsupportedCreditScoreException ex,
			HttpServletRequest request
	) {
		return buildResponse(HttpStatus.UNPROCESSABLE_CONTENT, ex.getMessage(), request, null);
	}

	@ExceptionHandler(TooManyPinAttemptsException.class)
	public ResponseEntity<ErrorResponseDTO> handleTooManyPinAttempts(
			TooManyPinAttemptsException ex,
			HttpServletRequest request
	) {
		return buildResponse(HttpStatus.TOO_MANY_REQUESTS, ex.getMessage(), request, null);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorResponseDTO> handleValidationErrors(
			MethodArgumentNotValidException ex,
			HttpServletRequest request
	) {
		Map<String, String> fieldErrors = new LinkedHashMap<>();
		for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
			// Preserve the first message reported per field for clean, deterministic output.
			fieldErrors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
		}
		return buildResponse(HttpStatus.BAD_REQUEST, "Validation failed", request, fieldErrors);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ErrorResponseDTO> handleUnreadableJson(
			HttpMessageNotReadableException ex,
			HttpServletRequest request
	) {
		return buildResponse(
				HttpStatus.BAD_REQUEST,
				"Malformed JSON request or invalid field value",
				request,
				null
		);
	}

	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<ErrorResponseDTO> handleTypeMismatch(
			MethodArgumentTypeMismatchException ex,
			HttpServletRequest request
	) {
		String message = "Invalid value for parameter '" + ex.getName() + "'";
		return buildResponse(HttpStatus.BAD_REQUEST, message, request, null);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ErrorResponseDTO> handleDataIntegrityViolation(
			DataIntegrityViolationException ex,
			HttpServletRequest request
	) {
		log.warn("Database constraint violation on path={}", request.getRequestURI());
		return buildResponse(
				HttpStatus.CONFLICT,
				"Request conflicts with existing data",
				request,
				null
		);
	}

	@ExceptionHandler(OptimisticLockingFailureException.class)
	public ResponseEntity<ErrorResponseDTO> handleOptimisticLockFailure(
			OptimisticLockingFailureException ex,
			HttpServletRequest request
	) {
		log.warn("Optimistic locking conflict on path={}", request.getRequestURI());
		return buildResponse(
				HttpStatus.CONFLICT,
				"Concurrent update detected. Please retry the request.",
				request,
				null
		);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorResponseDTO> handleUnexpectedException(
			Exception ex,
			HttpServletRequest request
	) {
		log.error("Unhandled exception on path={}", request.getRequestURI(), ex);
		return buildResponse(
				HttpStatus.INTERNAL_SERVER_ERROR,
				"An unexpected error occurred",
				request,
				null
		);
	}

	private ResponseEntity<ErrorResponseDTO> buildResponse(
			HttpStatus status,
			String message,
			HttpServletRequest request,
			Map<String, String> fieldErrors
	) {
		ErrorResponseDTO body = ErrorResponseDTO.builder()
				.timestamp(Instant.now())
				.status(status.value())
				.error(status.getReasonPhrase())
				.message(message)
				.path(request.getRequestURI())
				.fieldErrors(fieldErrors)
				.build();

		return ResponseEntity.status(status).body(body);
	}
}
