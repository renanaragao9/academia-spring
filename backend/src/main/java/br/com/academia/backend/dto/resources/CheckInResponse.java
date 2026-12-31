package br.com.academia.backend.dto.resources;

import java.time.LocalDateTime;

import br.com.academia.backend.entity.CheckIn;

public record CheckInResponse(Long id, Long studentId, LocalDateTime createdAt) {

	public static CheckInResponse from(CheckIn checkIn) {
		return new CheckInResponse(checkIn.getId(), checkIn.getStudent().getId(), checkIn.getCreatedAt());
	}
}
