package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.ChatEditRequest;
import br.com.academia.backend.dto.requests.ChatGifRequest;
import br.com.academia.backend.dto.requests.ChatPinRequest;
import br.com.academia.backend.dto.requests.ChatReactionRequest;
import br.com.academia.backend.dto.resources.ChatGifResponse;
import br.com.academia.backend.dto.resources.ChatMessageResponse;
import br.com.academia.backend.dto.resources.ChatPageResponse;
import br.com.academia.backend.dto.resources.ChatPresenceResponse;
import br.com.academia.backend.dto.resources.ChatTicketResponse;
import br.com.academia.backend.dto.resources.ChatUnreadResponse;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.security.AuthThrottle;
import br.com.academia.backend.service.appstudent.AppStudentAuthService;
import br.com.academia.backend.service.chat.ChatChannel;
import br.com.academia.backend.service.chat.ChatMember;
import br.com.academia.backend.service.chat.ChatService;
import br.com.academia.backend.service.chat.ChatTickets;
import br.com.academia.backend.service.chat.GifService;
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
@RequestMapping("/api/app-student/chat")
public class AppStudentChatController {

	private static final String TOKEN = "X-Student-Token";

	private final ChatService chat;

	private final ChatTickets tickets;

	private final GifService gifs;

	private final AppStudentAuthService auth;

	private final AuthThrottle authThrottle;

	public AppStudentChatController(ChatService chat, ChatTickets tickets, GifService gifs, AppStudentAuthService auth, AuthThrottle authThrottle) {
		this.chat = chat;
		this.tickets = tickets;
		this.gifs = gifs;
		this.auth = auth;
		this.authThrottle = authThrottle;
	}

	@GetMapping("/attachments/{id}")
	public ResponseEntity<byte[]> attachment(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return ChatDownload.response(chat.download(member(token), id));
	}

	@GetMapping("/gifs")
	public List<ChatGifResponse> gifs(@RequestHeader(value = TOKEN, required = false) String token, @RequestParam(required = false) String q) {
		authThrottle.gifs(auth.require(token).getId());

		return gifs.search(q);
	}

	@GetMapping("/messages")
	public ChatPageResponse messages(
			@RequestHeader(value = TOKEN, required = false) String token,
			@RequestParam(required = false) Long before,
			@RequestParam(required = false) Long around,
			@RequestParam(required = false) String q,
			@RequestParam(required = false) String kind
	) {
		ChatMember member = member(token);
		if (q != null || kind != null) {
			return chat.search(member, before, q, kind);
		}

		return around == null ? chat.page(member, before) : chat.around(member, around);
	}

	@GetMapping("/presence")
	public ChatPresenceResponse presence(@RequestHeader(value = TOKEN, required = false) String token) {
		return chat.staffOnline(auth.require(token));
	}

	@GetMapping("/messages/{id}")
	public ChatMessageResponse show(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return chat.show(member(token), id);
	}

	@GetMapping("/ticket")
	public ChatTicketResponse ticket(@RequestHeader(value = TOKEN, required = false) String token) {
		Student student = auth.require(token);

		return new ChatTicketResponse(tickets.issue(ChatChannel.student(student.getCompany().getId(), student.getId())));
	}

	@GetMapping("/unread")
	public ChatUnreadResponse unread(@RequestHeader(value = TOKEN, required = false) String token) {
		return chat.unreadByStudent(auth.require(token));
	}

	@PostMapping(path = "/messages", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public ChatMessageResponse store(
			@RequestHeader(value = TOKEN, required = false) String token,
			@RequestParam(required = false) String content,
			@RequestParam(required = false) Long replyToId,
			@RequestPart(required = false) List<MultipartFile> files
	) {
		ChatMember member = member(token);
		authThrottle.message(member.studentId());

		return chat.send(member, content, replyToId, files);
	}

	@PostMapping("/gif")
	@ResponseStatus(HttpStatus.CREATED)
	public ChatMessageResponse storeGif(@RequestHeader(value = TOKEN, required = false) String token, @Valid @RequestBody ChatGifRequest request) {
		ChatMember member = member(token);
		authThrottle.message(member.studentId());

		return chat.sendGif(member, request.url(), request.replyToId());
	}

	@PutMapping("/pin")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void pin(@RequestHeader(value = TOKEN, required = false) String token, @RequestBody ChatPinRequest request) {
		chat.pin(member(token), request.messageId());
	}

	@PutMapping("/messages/{id}/reaction")
	public ChatMessageResponse react(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id, @Valid @RequestBody ChatReactionRequest request) {
		return chat.react(member(token), id, request.emoji());
	}

	@PutMapping("/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void read(@RequestHeader(value = TOKEN, required = false) String token) {
		chat.read(member(token));
	}

	@PutMapping("/messages/{id}")
	public ChatMessageResponse update(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id, @Valid @RequestBody ChatEditRequest request) {
		ChatMember member = member(token);
		authThrottle.message(member.studentId());

		return chat.edit(member, id, request.content());
	}

	@DeleteMapping("/messages/{id}")
	public ChatMessageResponse delete(@RequestHeader(value = TOKEN, required = false) String token, @PathVariable Long id) {
		return chat.delete(member(token), id);
	}

	private ChatMember member(String token) {
		return ChatMember.student(auth.require(token));
	}
}
