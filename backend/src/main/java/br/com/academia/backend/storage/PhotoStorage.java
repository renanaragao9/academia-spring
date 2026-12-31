package br.com.academia.backend.storage;

import java.io.IOException;
import java.util.UUID;

import br.com.academia.backend.exception.NotFoundException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;

@Component
public class PhotoStorage {

	public static final String NAME = "[0-9a-f-]{36}\\.(jpg|png|webp)";

	private static final Logger log = LoggerFactory.getLogger(PhotoStorage.class);

	public record Photo(byte[] content, MediaType contentType) {
	}

	private final S3StorageService storage;

	public PhotoStorage(S3StorageService storage) {
		this.storage = storage;
	}

	public String upload(String folder, Long id, MultipartFile file) {
		byte[] content = read(file);
		ImageFormat format = detect(content);

		try {
			return storage.upload(
					folder + "/" + id + "/" + UUID.randomUUID() + "." + format.extension(),
					content,
					format.contentType().toString());
		} catch (SdkException e) {
			log.error("Falha ao enviar foto {}/{} ao S3", folder, id, e);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível enviar a foto para o S3.");
		}
	}

	public Photo download(String folder, Long id, String path) {
		if (!belongsTo(folder, id, path)) {
			throw new NotFoundException("Photo", id);
		}

		try {
			byte[] content = storage.download(path);

			return new Photo(content, detect(content).contentType());
		} catch (NoSuchKeyException e) {
			throw new NotFoundException("Photo", id);
		} catch (SdkException e) {
			log.error("Falha ao ler foto {}/{} no S3", folder, id, e);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível ler a foto no S3.");
		}
	}

	public void remove(String folder, Long id, String path) {
		if (!belongsTo(folder, id, path)) {
			return;
		}

		try {
			storage.delete(path);
		} catch (SdkException e) {
			log.warn("Foto antiga não removida do S3: {}", path, e);
		}
	}

	public Photo downloadNamed(String folder, Long id, String name) {
		return download(folder, id, named(folder, id, name));
	}

	public void removeNamed(String folder, Long id, String name) {
		remove(folder, id, named(folder, id, name));
	}

	private String named(String folder, Long id, String name) {
		if (name == null || !name.matches(NAME)) {
			throw new NotFoundException("Photo", id);
		}

		return storage.key(folder + "/" + id + "/" + name);
	}

	private static boolean belongsTo(String folder, Long id, String path) {
		return path != null && path.contains(folder + "/" + id + "/");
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
