package br.com.academia.backend.dto.resources;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CommunityHighlightsResponse(List<Person> birthdays, List<Person> veterans, List<Person> newcomers, List<Notice> notices) {

	public record Person(CommunityAuthorResponse student, LocalDate date) {
	}

	public record Notice(Long id, String content, String imagePath, LocalDateTime createdAt) {
	}
}
