package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TabletRequest(@NotBlank @Size(max = 80) String name) {
}
