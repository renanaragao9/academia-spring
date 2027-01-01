package br.com.academia.backend.controller;

import java.time.LocalDate;

import br.com.academia.backend.dto.resources.StudentActivityResponse;
import br.com.academia.backend.dto.resources.StudentReportResponse;
import br.com.academia.backend.service.report.StudentReportService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports/students")
public class StudentReportController {

	private final StudentReportService studentReportService;

	public StudentReportController(StudentReportService studentReportService) {
		this.studentReportService = studentReportService;
	}

	@GetMapping
	public StudentReportResponse report(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
		return studentReportService.report(from, to);
	}

	@GetMapping("/activity")
	public StudentActivityResponse activity(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
		return studentReportService.activity(from, to);
	}
}
