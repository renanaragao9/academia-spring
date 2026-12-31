package br.com.academia.backend.dto.requests;

import jakarta.validation.constraints.Size;

public record StudentHealthRequest(@Size(max = 2000) String restrictions) {
}
