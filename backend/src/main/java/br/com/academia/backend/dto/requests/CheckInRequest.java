package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotNull;

public record CheckInRequest(@NotNull Long studentId) {
}
