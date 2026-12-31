package br.com.academia.backend.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;

@Service
public class S3StorageService {

	private final S3Client s3Client;

	private final String bucket;

	private final String folder;

	public S3StorageService(
			S3Client s3Client,
			@Value("${app.aws.bucket}") String bucket,
			@Value("${app.aws.folder}") String folder
	) {
		this.s3Client = s3Client;
		this.bucket = bucket;
		this.folder = trimSlashes(folder);
	}

	public String upload(String path, byte[] content, String contentType) {
		String key = key(path);
		s3Client.putObject(
				request -> request.bucket(bucket).key(key).contentType(contentType),
				RequestBody.fromBytes(content));

		return key;
	}

	public byte[] download(String key) {
		return s3Client.getObjectAsBytes(request -> request.bucket(bucket).key(key)).asByteArray();
	}

	public void delete(String key) {
		s3Client.deleteObject(request -> request.bucket(bucket).key(key));
	}

	private String key(String path) {
		String relative = trimSlashes(path);

		return folder.isEmpty() ? relative : folder + "/" + relative;
	}

	private static String trimSlashes(String value) {
		return value.replaceAll("^/+|/+$", "");
	}
}
