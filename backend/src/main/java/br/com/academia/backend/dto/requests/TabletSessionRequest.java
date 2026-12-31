package br.com.academia.backend.dto.requests;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TabletSessionRequest(@NotBlank @Size(max = 40) String code, @NotNull LocalDate birthDate) {
}
