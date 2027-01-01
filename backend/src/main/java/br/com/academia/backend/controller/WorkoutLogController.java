package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.resources.WorkoutLogResponse;
import br.com.academia.backend.service.studentevent.WorkoutLogService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/training-sheets/activity")
public class WorkoutLogController {

	private final WorkoutLogService workoutLogService;

	public WorkoutLogController(WorkoutLogService workoutLogService) {
		this.workoutLogService = workoutLogService;
	}

	@GetMapping
	public List<WorkoutLogResponse> index(@RequestParam Long studentId) {
		return workoutLogService.index(studentId);
	}
}
