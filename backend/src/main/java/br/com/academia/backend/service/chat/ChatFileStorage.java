package br.com.academia.backend.service.chat;

import java.io.IOException;
import java.util.UUID;

import br.com.academia.backend.entity.ChatAttachment;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.storage.S3StorageService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;

@Component
public class ChatFileStorage {

	private static final Logger LOG = LoggerFactory.getLogger(ChatFileStorage.class);

	private static final int MAX_NAME = 200;

	private final S3StorageService storage;

	public ChatFileStorage(S3StorageService storage) {
		this.storage = storage;
	}

	ChatAttachment upload(Long companyId, MultipartFile file) {
		byte[] content = read(file);
		String name = name(file.getOriginalFilename());
		String mime = ChatFileType.detect(content, name, file.getContentType())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "O tipo do arquivo " + name + " não é aceito."));

		return store(companyId, content, name, mime);
	}

	ChatAttachment copy(Long companyId, ChatAttachment source) {
		return store(companyId, download(source), source.getName(), source.getMime());
	}

	byte[] download(ChatAttachment attachment) {
		try {
			return storage.download(attachment.getPath());
		}
		catch (NoSuchKeyException exception) {
			throw new NotFoundException("ChatAttachment", attachment.getId());
		}
		catch (SdkException exception) {
			LOG.error("Falha ao ler anexo {} do chat no S3", attachment.getId(), exception);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível ler o arquivo.");
		}
	}

	void remove(ChatAttachment attachment) {
		try {
			storage.delete(attachment.getPath());
		}
		catch (SdkException exception) {
			LOG.warn("Anexo {} do chat não removido do S3", attachment.getId(), exception);
		}
	}

	private ChatAttachment store(Long companyId, byte[] content, String name, String mime) {
		ChatAttachment attachment = new ChatAttachment();
		attachment.setName(name);
		attachment.setMime(mime);
		attachment.setSize(content.length);
		try {
			attachment.setPath(storage.upload("chat/" + companyId + "/" + UUID.randomUUID(), content, mime));
		}
		catch (SdkException exception) {
			LOG.error("Falha ao enviar anexo do chat ao S3", exception);
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível enviar o arquivo.");
		}

		return attachment;
	}

	static String name(String original) {
		String name = original == null ? "" : original.replaceAll("^.*[/\\\\]", "").replaceAll("[\\p{Cntrl}\"]", "").strip();
		if (name.isEmpty()) {
			return "arquivo";
		}

		return name.length() <= MAX_NAME ? name : name.substring(name.length() - MAX_NAME);
	}

	private static byte[] read(MultipartFile file) {
		try {
			return file.getBytes();
		}
		catch (IOException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler o arquivo.");
		}
	}
}
