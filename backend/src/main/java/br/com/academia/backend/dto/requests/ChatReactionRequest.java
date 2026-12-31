package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ChatReactionRequest(@Size(max = 16) @Pattern(regexp = "[^\\p{L}\\p{N}\\p{Punct}\\s]+") String emoji) {
}
