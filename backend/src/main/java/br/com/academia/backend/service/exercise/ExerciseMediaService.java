package br.com.academia.backend.service.exercise;

import java.io.IOException;
import java.util.UUID;

import br.com.academia.backend.dto.resources.ExerciseResponse;
import br.com.academia.backend.entity.Exercise;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ExerciseRepository;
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
public class ExerciseMediaService {

	private static final Logger log = LoggerFactory.getLogger(ExerciseMediaService.class);

	public record Media(byte[] content, MediaType contentType) {
	}

	private final ShowExerciseService showExerciseService;

	private final ExerciseRepository exerciseRepository;

	private final S3StorageService storage;

	private final TenantEntityListener tenant;

	public ExerciseMediaService(
			ShowExerciseService showExerciseService,
			ExerciseRepository exerciseRepository,
			S3StorageService storage,
			TenantEntityListener tenant
	) {
		this.tenant = tenant;
		this.showExerciseService = showExerciseService;
		this.exerciseRepository = exerciseRepository;
		this.storage = storage;
	}

	public ExerciseResponse upload(Long id, ExerciseMediaKind kind, MultipartFile file) {
		Exercise exercise = showExerciseService.find(id);
		tenant.checkWrite(exercise);
		byte[] content = read(file);
		ImageFormat format = detect(kind, content);
		String previous = path(exercise, kind);
		String key;

		try {
			key = storage.upload(
					"exercises/" + id + "/" + UUID.randomUUID() + "." + format.extension(),
					content,
					format.contentType().toString());
		} catch (SdkException e) {
			log.error("Falha ao enviar mídia do exercício {} ao S3", id, e);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível enviar o arquivo para o S3.");
		}

		if (kind == ExerciseMediaKind.IMAGE) {
			exercise.setImagePath(key);
		} else {
			exercise.setGifPath(key);
		}

		ExerciseResponse response = ExerciseResponse.from(exerciseRepository.saveAndFlush(exercise));
		remove(id, previous);

		return response;
	}

	public Media download(Long id, ExerciseMediaKind kind) {
		String path = path(showExerciseService.find(id), kind);

		if (!belongsTo(id, path)) {
			throw new NotFoundException("ExerciseMedia", id);
		}

		try {
			byte[] content = storage.download(path);

			return new Media(content, detect(kind, content).contentType());
		} catch (SdkException e) {
			log.error("Falha ao ler mídia do exercício {} no S3", id, e);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível ler o arquivo no S3.");
		}
	}

	private static String path(Exercise exercise, ExerciseMediaKind kind) {
		return kind == ExerciseMediaKind.IMAGE ? exercise.getImagePath() : exercise.getGifPath();
	}

	private void remove(Long id, String previous) {
		if (!belongsTo(id, previous)) {
			return;
		}

		try {
			storage.delete(previous);
		} catch (SdkException e) {
			log.warn("Arquivo antigo não removido do S3: {}", previous, e);
		}
	}

	private static byte[] read(MultipartFile file) {
		try {
			return file.getBytes();
		} catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler o arquivo.");
		}
	}

	private static ImageFormat detect(ExerciseMediaKind kind, byte[] content) {
		return ImageFormat.detect(content)
				.filter(format -> (format == ImageFormat.GIF) == (kind == ExerciseMediaKind.GIF))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
						kind == ExerciseMediaKind.GIF ? "Envie um arquivo GIF." : "Envie uma imagem JPG, PNG ou WEBP."));
	}

	private static boolean belongsTo(Long id, String path) {
		return ExerciseMediaKind.isStored(path) && path.contains("exercises/" + id + "/");
	}
}
