package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.CommunityCommentRequest;
import br.com.academia.backend.dto.requests.CommunityLikeRequest;
import br.com.academia.backend.dto.resources.CommunityCommentResponse;
import br.com.academia.backend.dto.resources.CommunityFeedResponse;
import br.com.academia.backend.dto.resources.CommunityHighlightsResponse;
import br.com.academia.backend.dto.resources.CommunityLikeResponse;
import br.com.academia.backend.dto.resources.CommunityPostResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.community.CommunityMember;
import br.com.academia.backend.service.community.CommunityService;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.storage.PhotoStorage;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/community")
public class CommunityController {

	private final CommunityService community;

	private final ShowCompanyService showCompanyService;

	public CommunityController(CommunityService community, ShowCompanyService showCompanyService) {
		this.community = community;
		this.showCompanyService = showCompanyService;
	}

	@GetMapping("/highlights")
	public CommunityHighlightsResponse highlights() {
		return community.highlights(member());
	}

	@GetMapping("/posts")
	public CommunityFeedResponse index(@RequestParam(required = false) Long before) {
		return community.feed(member(), before);
	}

	@PostMapping(path = "/posts", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public CommunityPostResponse store(@RequestParam(required = false) String content, @RequestPart(required = false) MultipartFile file) {
		return community.publish(member(), content, file);
	}

	@DeleteMapping("/posts/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		community.deletePost(member(), id);
	}

	@PutMapping("/posts/{id}/like")
	public CommunityLikeResponse like(@PathVariable Long id, @Valid @RequestBody CommunityLikeRequest request) {
		return community.like(member(), id, request.liked());
	}

	@GetMapping("/posts/{id}/image")
	public ResponseEntity<byte[]> image(@PathVariable Long id) {
		return image(community.image(member(), id));
	}

	@GetMapping("/posts/{id}/comments")
	public List<CommunityCommentResponse> comments(@PathVariable Long id) {
		return community.comments(member(), id);
	}

	@PostMapping("/posts/{id}/comments")
	@ResponseStatus(HttpStatus.CREATED)
	public List<CommunityCommentResponse> comment(@PathVariable Long id, @Valid @RequestBody CommunityCommentRequest request) {
		return community.comment(member(), id, request.content());
	}

	@DeleteMapping("/comments/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteComment(@PathVariable Long id) {
		community.deleteComment(member(), id);
	}

	@GetMapping("/students/{id}/photo")
	public ResponseEntity<byte[]> studentPhoto(@PathVariable Long id) {
		return image(community.studentPhoto(member(), id));
	}

	private CommunityMember member() {
		AuthenticatedUser user = CurrentUser.get()
				.filter(current -> current.companyId() != null)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Seu usuário não está ligado a uma academia."));

		return CommunityMember.staff(showCompanyService.find(user.companyId()), user.id());
	}

	private static ResponseEntity<byte[]> image(PhotoStorage.Photo photo) {
		return ResponseEntity.ok().contentType(photo.contentType()).body(photo.content());
	}
}
