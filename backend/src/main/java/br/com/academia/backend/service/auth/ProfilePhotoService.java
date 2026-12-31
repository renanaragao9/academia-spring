package br.com.academia.backend.service.auth;

import br.com.academia.backend.dto.resources.ProfileResponse;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.repository.UserRepository;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ProfilePhotoService {

	public static final String FOLDER = "users";

	private final AuthTokenService authTokenService;

	private final UserRepository userRepository;

	private final PhotoStorage photoStorage;

	public ProfilePhotoService(AuthTokenService authTokenService, UserRepository userRepository, PhotoStorage photoStorage) {
		this.authTokenService = authTokenService;
		this.userRepository = userRepository;
		this.photoStorage = photoStorage;
	}

	public ProfileResponse upload(String authorization, MultipartFile file) {
		User user = authTokenService.authenticate(authorization);

		return replace(user, photoStorage.upload(FOLDER, user.getId(), file));
	}

	public ProfileResponse delete(String authorization) {
		return replace(authTokenService.authenticate(authorization), null);
	}

	public PhotoStorage.Photo download(String authorization) {
		User user = authTokenService.authenticate(authorization);

		return photoStorage.download(FOLDER, user.getId(), user.getImagePath());
	}

	private ProfileResponse replace(User user, String path) {
		String previous = user.getImagePath();
		user.setImagePath(path);
		ProfileResponse response = ProfileResponse.from(userRepository.saveAndFlush(user));
		photoStorage.remove(FOLDER, user.getId(), previous);

		return response;
	}
}
