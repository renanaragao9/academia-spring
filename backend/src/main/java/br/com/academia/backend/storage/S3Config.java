package br.com.academia.backend.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.AwsCredentialsProvider;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

@Configuration
public class S3Config {

	@Bean
	S3Client s3Client(
			@Value("${app.aws.access-key-id}") String accessKeyId,
			@Value("${app.aws.secret-access-key}") String secretAccessKey,
			@Value("${app.aws.region}") String region,
			@Value("${app.aws.path-style}") boolean pathStyle
	) {
		return S3Client.builder()
				.region(Region.of(region))
				.forcePathStyle(pathStyle)
				.credentialsProvider(credentials(accessKeyId, secretAccessKey))
				.build();
	}

	private static AwsCredentialsProvider credentials(String accessKeyId, String secretAccessKey) {
		if (accessKeyId.isBlank() || secretAccessKey.isBlank()) {
			return DefaultCredentialsProvider.builder().build();
		}

		return StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKeyId, secretAccessKey));
	}
}
