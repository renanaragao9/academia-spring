package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatGifRequest(@NotBlank @Size(max = 500) String url, Long replyToId) {
}
