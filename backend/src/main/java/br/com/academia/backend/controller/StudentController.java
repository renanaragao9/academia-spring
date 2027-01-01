package br.com.academia.backend.controller;

import java.net.URI;
import java.util.List;

import br.com.academia.backend.dto.requests.StudentRequest;
import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.service.student.DeleteStudentService;
import br.com.academia.backend.service.student.IndexStudentService;
import br.com.academia.backend.service.student.ResetStudentPasswordService;
import br.com.academia.backend.service.student.ShowStudentService;
import br.com.academia.backend.service.student.StoreStudentService;
import br.com.academia.backend.service.student.UpdateStudentService;
import br.com.academia.backend.service.student.StudentPhotoService;
import br.com.academia.backend.dto.resources.NextStudentCodeResponse;
import br.com.academia.backend.service.student.NextStudentCodeService;
import br.com.academia.backend.dto.requests.StudentHealthRequest;
import br.com.academia.backend.dto.resources.StudentHealthResponse;
import br.com.academia.backend.service.student.StudentHealthService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/students")
public class StudentController {

	private final IndexStudentService indexStudentService;

	private final ShowStudentService showStudentService;

	private final StoreStudentService storeStudentService;

	private final UpdateStudentService updateStudentService;

	private final DeleteStudentService deleteStudentService;

	private final StudentPhotoService studentPhotoService;

	private final NextStudentCodeService nextStudentCodeService;

	private final StudentHealthService studentHealthService;

	private final ResetStudentPasswordService resetStudentPasswordService;

	public StudentController(
			IndexStudentService indexStudentService,
			ShowStudentService showStudentService,
			StoreStudentService storeStudentService,
			UpdateStudentService updateStudentService,
			DeleteStudentService deleteStudentService,
			StudentPhotoService studentPhotoService,
			NextStudentCodeService nextStudentCodeService,
			StudentHealthService studentHealthService,
			ResetStudentPasswordService resetStudentPasswordService
		) {
			this.resetStudentPasswordService = resetStudentPasswordService;
			this.studentHealthService = studentHealthService;
			this.nextStudentCodeService = nextStudentCodeService;
			this.studentPhotoService = studentPhotoService;
			this.indexStudentService = indexStudentService;
			this.showStudentService = showStudentService;
			this.storeStudentService = storeStudentService;
			this.updateStudentService = updateStudentService;
			this.deleteStudentService = deleteStudentService;
		}

	@GetMapping("/{id}/health")
	public StudentHealthResponse health(@PathVariable Long id) {
		return studentHealthService.show(id);
	}

	@GetMapping
	public List<StudentResponse> index() {
		return indexStudentService.run();
	}

	@GetMapping("/next-code")
	public NextStudentCodeResponse nextCode() {
		return new NextStudentCodeResponse(nextStudentCodeService.run());
	}

	@GetMapping("/{id}/photo")
	public ResponseEntity<byte[]> photo(@PathVariable Long id) {
		return ImageDownload.response(studentPhotoService.download(id));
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

	@PutMapping("/{id}/password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void resetPassword(@PathVariable Long id) {
		resetStudentPasswordService.run(id);
	}

	@PutMapping("/{id}")
	public StudentResponse update(
		@PathVariable Long id,
		@Valid @RequestBody
		StudentRequest studentRequest
	) {
		return updateStudentService.run(id, studentRequest);
	}

	@PutMapping("/{id}/health")
	public StudentHealthResponse updateHealth(@PathVariable Long id, @Valid @RequestBody StudentHealthRequest request) {
		return studentHealthService.update(id, request.restrictions());
	}

	@PutMapping(path = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public StudentResponse uploadPhoto(@PathVariable Long id, @RequestPart MultipartFile file) {
		return studentPhotoService.upload(id, file);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		deleteStudentService.run(id);
	}

	@DeleteMapping("/{id}/photo")
	public StudentResponse deletePhoto(@PathVariable Long id) {
		return studentPhotoService.delete(id);
	}
}
