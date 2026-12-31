package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ChatEditRequest(@NotNull @Size(max = 2000) String content) {
}
