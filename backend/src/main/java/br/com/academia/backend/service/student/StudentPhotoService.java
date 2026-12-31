package br.com.academia.backend.service.student;

import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.storage.PhotoStorage;
import br.com.academia.backend.tenant.TenantEntityListener;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class StudentPhotoService {

	private static final String FOLDER = "students";

	private final ShowStudentService showStudentService;

	private final StudentRepository studentRepository;

	private final PhotoStorage photoStorage;

	private final TenantEntityListener tenant;

	public StudentPhotoService(
			ShowStudentService showStudentService,
			StudentRepository studentRepository,
			PhotoStorage photoStorage,
			TenantEntityListener tenant
	) {
		this.showStudentService = showStudentService;
		this.studentRepository = studentRepository;
		this.photoStorage = photoStorage;
		this.tenant = tenant;
	}

	public StudentResponse upload(Long id, MultipartFile file) {
		Student student = showStudentService.find(id);
		tenant.checkWrite(student);

		return replace(student, photoStorage.upload(FOLDER, id, file));
	}

	public StudentResponse delete(Long id) {
		Student student = showStudentService.find(id);
		tenant.checkWrite(student);

		return replace(student, null);
	}

	public PhotoStorage.Photo download(Long id) {
		return photoStorage.download(FOLDER, id, showStudentService.find(id).getImagePath());
	}

	private StudentResponse replace(Student student, String path) {
		String previous = student.getImagePath();
		student.setImagePath(path);
		StudentResponse response = StudentResponse.from(studentRepository.saveAndFlush(student));
		photoStorage.remove(FOLDER, student.getId(), previous);

		return response;
	}
}
