package br.com.academia.backend.controller;

import br.com.academia.backend.dto.resources.PublicCompanyResponse;
import br.com.academia.backend.service.landing.PublicCompanyService;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/companies/{slug}")
public class PublicCompanyController {

	private final PublicCompanyService publicCompanyService;

	public PublicCompanyController(PublicCompanyService publicCompanyService) {
		this.publicCompanyService = publicCompanyService;
	}

	@GetMapping
	public PublicCompanyResponse show(@PathVariable String slug) {
		return publicCompanyService.show(slug);
	}

	@GetMapping("/photo")
	public ResponseEntity<byte[]> photo(@PathVariable String slug) {
		return image(publicCompanyService.photo(slug));
	}

	@GetMapping("/photos/{name}")
	public ResponseEntity<byte[]> landingPhoto(@PathVariable String slug, @PathVariable String name) {
		return image(publicCompanyService.landingPhoto(slug, name));
	}

	private static ResponseEntity<byte[]> image(PhotoStorage.Photo photo) {
		return ResponseEntity.ok().contentType(photo.contentType()).body(photo.content());
	}
}
