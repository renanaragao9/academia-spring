package br.com.academia.backend.dto.requests;

public record ChatStateRequest(Boolean pinned, Boolean archived, Boolean unread) {
}
