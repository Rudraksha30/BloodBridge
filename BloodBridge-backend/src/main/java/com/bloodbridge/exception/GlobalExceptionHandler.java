package com.bloodbridge.exception;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiErrorResponse> handleValidationErrors(MethodArgumentNotValidException ex,
			HttpServletRequest request) {

		Map<String, String> errors = new HashMap<>();

		ex.getBindingResult().getFieldErrors()
				.forEach(error -> errors.put(error.getField(), error.getDefaultMessage()));

		ApiErrorResponse response = new ApiErrorResponse(400, "Bad Request", errors.toString(),
				request.getRequestURI());

		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(DuplicateResourceException.class)
	public ResponseEntity<ApiErrorResponse> handleDuplicateResource(DuplicateResourceException ex,
			HttpServletRequest request) {

		ApiErrorResponse response = new ApiErrorResponse(409, "Conflict", ex.getMessage(), request.getRequestURI());

		return new ResponseEntity<>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(InvalidCredentialsException.class)
	public ResponseEntity<ApiErrorResponse> handleInvalidCredentials(InvalidCredentialsException ex,
			HttpServletRequest request) {

		ApiErrorResponse response = new ApiErrorResponse(401, "Unauthorized", ex.getMessage(), request.getRequestURI());

		return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
	}

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiErrorResponse> handleResourceNotFound(ResourceNotFoundException ex,
			HttpServletRequest request) {

		ApiErrorResponse response = new ApiErrorResponse(404, "Not Found", ex.getMessage(), request.getRequestURI());

		return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
	}

	// Handle Spring ResponseStatusException
	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<ApiErrorResponse> handleResponseStatusException(ResponseStatusException ex,
			HttpServletRequest request) {

		int status = ex.getStatusCode().value();

		String error = HttpStatus.valueOf(status).getReasonPhrase();

		ApiErrorResponse response = new ApiErrorResponse(status, error, ex.getReason(), request.getRequestURI());

		return new ResponseEntity<>(response, ex.getStatusCode());
	}

	// Handle unexpected errors
	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiErrorResponse> handleGeneralErrors(Exception ex, HttpServletRequest request) {

		ApiErrorResponse response = new ApiErrorResponse(500, "Internal Server Error",
				"Something went wrong on the server", request.getRequestURI());

		return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
	}
}
