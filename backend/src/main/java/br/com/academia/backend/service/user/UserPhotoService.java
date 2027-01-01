package br.com.academia.backend.service.user;

import br.com.academia.backend.service.auth.ProfilePhotoService;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.stereotype.Service;

@Service
public class UserPhotoService {

	private final ShowUserService showUserService;

	private final PhotoStorage photoStorage;

	public UserPhotoService(ShowUserService showUserService, PhotoStorage photoStorage) {
		this.showUserService = showUserService;
		this.photoStorage = photoStorage;
	}

	public PhotoStorage.Photo download(Long id) {
		return photoStorage.download(ProfilePhotoService.FOLDER, id, showUserService.find(id).getImagePath());
	}
}
