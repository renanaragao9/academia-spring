package br.com.academia.backend.dto.requests;

import java.util.Set;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ChatForwardRequest(@NotEmpty @Size(max = 10) Set<@NotNull Long> studentIds) {
}
