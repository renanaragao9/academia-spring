package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.CommunityCommentRequest;
import br.com.academia.backend.dto.requests.CommunityLikeRequest;
import br.com.academia.backend.dto.resources.CommunityCommentResponse;
import br.com.academia.backend.dto.resources.CommunityFeedResponse;
import br.com.academia.backend.dto.resources.CommunityHighlightsResponse;
import br.com.academia.backend.dto.resources.CommunityLikeResponse;
import br.com.academia.backend.dto.resources.CommunityPostResponse;
import br.com.academia.backend.security.AuthThrottle;
import br.com.academia.backend.service.appstudent.AppStudentAuthService;
import br.com.academia.backend.service.community.CommunityMember;
import br.com.academia.backend.service.community.CommunityService;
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
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/app-student/community")
public class AppStudentCommunityController {

	private static final String TOKEN = "X-Student-Token";

	private final CommunityService community;

	private final AppStudentAuthService auth;

	private final AuthThrottle authThrottle;

	public AppStudentCommunityController(CommunityService community, AppStudentAuthService auth, AuthThrottle authThrottle) {
		this.community = community;
		this.auth = auth;
		this.authThrottle = authThrottle;
	}

	@GetMapping("/highlights")
	public CommunityHighlightsResponse highlights(@RequestHeader(value = TOKEN, required = false) String token) {
		return community.highlights(member(token));
	}

	@GetMapping("/posts")
	public CommunityFeedResponse index(@RequestHeader(value = TOKEN, required = false) String token, @RequestParam(required = false) Long before) {
		return community.feed(member(token), before);
	}

	@PostMapping(path = "/posts", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public CommunityPostResponse store(@RequestHeader(value = TOKEN, required = false) String token, @RequestParam(required = false) String content, @RequestPart(required = false) MultipartFile file) {
		CommunityMember member = member(token);
		authThrottle.publish(member.studentId());

		return community.publish(member, content, file);
	}

	@DeleteMapping("/posts/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		community.deletePost(member(token), id);
	}

	@PutMapping("/posts/{id}/like")
	public CommunityLikeResponse like(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id, @Valid @RequestBody CommunityLikeRequest request) {
		return community.like(member(token), id, request.liked());
	}

	@GetMapping("/posts/{id}/image")
	public ResponseEntity<byte[]> image(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return image(community.image(member(token), id));
	}

	@GetMapping("/posts/{id}/comments")
	public List<CommunityCommentResponse> comments(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return community.comments(member(token), id);
	}

	@PostMapping("/posts/{id}/comments")
	@ResponseStatus(HttpStatus.CREATED)
	public List<CommunityCommentResponse> comment(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id, @Valid @RequestBody CommunityCommentRequest request) {
		CommunityMember member = member(token);
		authThrottle.comment(member.studentId());

		return community.comment(member, id, request.content());
	}

	@DeleteMapping("/comments/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteComment(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		community.deleteComment(member(token), id);
	}

	@GetMapping("/students/{id}/photo")
	public ResponseEntity<byte[]> studentPhoto(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return image(community.studentPhoto(member(token), id));
	}

	private CommunityMember member(String token) {
		return CommunityMember.student(auth.require(token));
	}

	private static ResponseEntity<byte[]> image(PhotoStorage.Photo photo) {
		return ResponseEntity.ok().contentType(photo.contentType()).body(photo.content());
	}
}
