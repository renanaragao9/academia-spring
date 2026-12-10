package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.StudentRequest;
import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.service.student.DeleteStudentService;
import br.com.academia.backend.service.student.IndexStudentService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.student.StoreStudentService;
import br.com.academia.backend.service.student.UpdateStudentService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/students")
public class StudentController {

	private final IndexStudentService indexStudentService;

	private final ShowStudentService showStudentService;

	private final StoreStudentService storeStudentService;

	private final UpdateStudentService updateStudentService;

	private final DeleteStudentService deleteStudentService;

	public StudentController(
			IndexStudentService indexStudentService,
			ShowStudentService showStudentService,
			StoreStudentService storeStudentService,
			UpdateStudentService updateStudentService,
			DeleteStudentService deleteStudentService
		) {
			this.indexStudentService = indexStudentService;
			this.showStudentService = showStudentService;
			this.storeStudentService = storeStudentService;
			this.updateStudentService = updateStudentService;
			this.deleteStudentService = deleteStudentService;
		}

	@GetMapping
	public List<StudentResponse> index() {
		return indexStudentService.run();
	}

	@GetMapping("/{id}")
	public StudentResponse show(@PathVariable Long id) {
		return showStudentService.run(id);
	}

	@PostMapping
	public ResponseEntity<StudentResponse> store(
		@Valid
		@RequestBody
		StudentRequest studentRequest
	) {
		StudentResponse created = storeStudentService.run(studentRequest);

		URI location = ServletUriComponentsBuilder.fromCurrentRequest()
				.path("/{id}")
				.buildAndExpand(created.id())
				.toUri();

		return ResponseEntity.created(location).body(created);
	}

	@PutMapping("/{id}")
	public StudentResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		StudentRequest studentRequest
	) {
		return updateStudentService.run(id, studentRequest);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteStudentService.run(id);
	}
}
