package br.com.academia.backend.service.student;

import java.io.IOException;
import java.util.UUID;

import br.com.academia.backend.dto.resources.StudentResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.storage.ImageFormat;
import br.com.academia.backend.storage.S3StorageService;
import br.com.academia.backend.tenant.TenantEntityListener;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.exception.SdkException;

@Service
public class StudentPhotoService {

	private static final Logger log = LoggerFactory.getLogger(StudentPhotoService.class);

	public record Photo(byte[] content, MediaType contentType) {
	}

	private final ShowStudentService showStudentService;

	private final StudentRepository studentRepository;

	private final S3StorageService storage;

	private final TenantEntityListener tenant;

	public StudentPhotoService(
			ShowStudentService showStudentService,
			StudentRepository studentRepository,
			S3StorageService storage,
			TenantEntityListener tenant
	) {
		this.showStudentService = showStudentService;
		this.studentRepository = studentRepository;
		this.storage = storage;
		this.tenant = tenant;
	}

	public StudentResponse upload(Long id, MultipartFile file) {
		Student student = showStudentService.find(id);
		tenant.checkWrite(student);
		byte[] content = read(file);
		ImageFormat format = detect(content);
		String previous = student.getImagePath();
		String key;

		try {
			key = storage.upload(
					"students/" + id + "/" + UUID.randomUUID() + "." + format.extension(),
					content,
					format.contentType().toString());
		} catch (SdkException e) {
			log.error("Falha ao enviar foto do aluno {} ao S3", id, e);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível enviar a foto para o S3.");
		}

		student.setImagePath(key);
		StudentResponse response = StudentResponse.from(studentRepository.saveAndFlush(student));
		remove(id, previous);

		return response;
	}

	public StudentResponse delete(Long id) {
		Student student = showStudentService.find(id);
		tenant.checkWrite(student);
		String previous = student.getImagePath();

		student.setImagePath(null);
		StudentResponse response = StudentResponse.from(studentRepository.saveAndFlush(student));
		remove(id, previous);

		return response;
	}

	public Photo download(Long id) {
		String path = showStudentService.find(id).getImagePath();

		if (!belongsTo(id, path)) {
			throw new NotFoundException("StudentPhoto", id);
		}

		try {
			byte[] content = storage.download(path);

			return new Photo(content, detect(content).contentType());
		} catch (SdkException e) {
			log.error("Falha ao ler foto do aluno {} no S3", id, e);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível ler a foto no S3.");
		}
	}

	private void remove(Long id, String previous) {
		if (!belongsTo(id, previous)) {
			return;
		}

		try {
			storage.delete(previous);
		} catch (SdkException e) {
			log.warn("Foto antiga não removida do S3: {}", previous, e);
		}
	}

	private static boolean belongsTo(Long id, String path) {
		return path != null && path.contains("students/" + id + "/");
	}

	private static ImageFormat detect(byte[] content) {
		return ImageFormat.detect(content)
				.filter(format -> format != ImageFormat.GIF)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma imagem JPG, PNG ou WEBP."));
	}

	private static byte[] read(MultipartFile file) {
		try {
			return file.getBytes();
		} catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler o arquivo.");
		}
	}
}
