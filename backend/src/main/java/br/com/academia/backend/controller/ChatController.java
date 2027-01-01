package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.ChatEditRequest;
import br.com.academia.backend.dto.requests.ChatForwardRequest;
import br.com.academia.backend.dto.requests.ChatGifRequest;
import br.com.academia.backend.dto.requests.ChatPinRequest;
import br.com.academia.backend.dto.requests.ChatReactionRequest;
import br.com.academia.backend.dto.requests.ChatStateRequest;
import br.com.academia.backend.dto.resources.ChatConversationResponse;
import br.com.academia.backend.dto.resources.ChatGifResponse;
import br.com.academia.backend.dto.resources.ChatMessageResponse;
import br.com.academia.backend.dto.resources.ChatPageResponse;
import br.com.academia.backend.dto.resources.ChatPresenceResponse;
import br.com.academia.backend.dto.resources.ChatTicketResponse;
import br.com.academia.backend.dto.resources.ChatUnreadResponse;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.chat.ChatChannel;
import br.com.academia.backend.service.chat.ChatMember;
import br.com.academia.backend.service.chat.ChatService;
import br.com.academia.backend.service.chat.ChatTickets;
import br.com.academia.backend.service.chat.GifService;
import br.com.academia.backend.service.company.ShowCompanyService;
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
@RequestMapping("/api/chat")
public class ChatController {

	private final ChatService chat;

	private final ChatTickets tickets;

	private final GifService gifs;

	private final ShowCompanyService showCompanyService;

	public ChatController(ChatService chat, ChatTickets tickets, GifService gifs, ShowCompanyService showCompanyService) {
		this.chat = chat;
		this.tickets = tickets;
		this.gifs = gifs;
		this.showCompanyService = showCompanyService;
	}

	@GetMapping("/conversations/{studentId}/attachments/{id}")
	public ResponseEntity<byte[]> attachment(@PathVariable Long studentId, @PathVariable Long id) {
		return ChatDownload.response(chat.download(member(studentId), id));
	}

	@GetMapping("/gifs")
	public List<ChatGifResponse> gifs(@RequestParam(required = false) String q) {
		return gifs.search(q);
	}

	@GetMapping("/conversations")
	public List<ChatConversationResponse> index() {
		return chat.conversations(user().companyId());
	}

	@GetMapping("/conversations/{studentId}/messages")
	public ChatPageResponse messages(
			@PathVariable Long studentId,
			@RequestParam(required = false) Long before,
			@RequestParam(required = false) Long around,
			@RequestParam(required = false) String q,
			@RequestParam(required = false) String kind
	) {
		ChatMember member = member(studentId);
		if (q != null || kind != null) {
			return chat.search(member, before, q, kind);
		}

		return around == null ? chat.page(member, before) : chat.around(member, around);
	}

	@GetMapping("/presence")
	public ChatPresenceResponse presence() {
		return chat.studentsOnline(user().companyId());
	}

	@GetMapping("/conversations/{studentId}/messages/{id}")
	public ChatMessageResponse show(@PathVariable Long studentId, @PathVariable Long id) {
		return chat.show(member(studentId), id);
	}

	@GetMapping("/ticket")
	public ChatTicketResponse ticket() {
		return new ChatTicketResponse(tickets.issue(ChatChannel.staff(user().companyId())));
	}

	@GetMapping("/unread")
	public ChatUnreadResponse unread() {
		return chat.unreadByStaff(user().companyId());
	}

	@PostMapping("/conversations/{studentId}/messages/{id}/forward")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void forward(@PathVariable Long studentId, @PathVariable Long id, @Valid @RequestBody ChatForwardRequest request) {
		chat.forward(member(studentId), id, request.studentIds());
	}

	@PostMapping(path = "/conversations/{studentId}/messages", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public ChatMessageResponse store(
			@PathVariable Long studentId,
			@RequestParam(required = false) String content,
			@RequestParam(required = false) Long replyToId,
			@RequestPart(required = false) List<MultipartFile> files
	) {
		return chat.send(member(studentId), content, replyToId, files);
	}

	@PostMapping("/conversations/{studentId}/gif")
	@ResponseStatus(HttpStatus.CREATED)
	public ChatMessageResponse storeGif(@PathVariable Long studentId, @Valid @RequestBody ChatGifRequest request) {
		return chat.sendGif(member(studentId), request.url(), request.replyToId());
	}

	@PutMapping("/conversations/{studentId}/pin")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void pin(@PathVariable Long studentId, @RequestBody ChatPinRequest request) {
		chat.pin(member(studentId), request.messageId());
	}

	@PutMapping("/conversations/{studentId}/messages/{id}/reaction")
	public ChatMessageResponse react(@PathVariable Long studentId, @PathVariable Long id, @Valid @RequestBody ChatReactionRequest request) {
		return chat.react(member(studentId), id, request.emoji());
	}

	@PutMapping("/conversations/{studentId}/read")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void read(@PathVariable Long studentId) {
		chat.read(member(studentId));
	}

	@PutMapping("/conversations/{studentId}/messages/{id}")
	public ChatMessageResponse update(@PathVariable Long studentId, @PathVariable Long id, @Valid @RequestBody ChatEditRequest request) {
		return chat.edit(member(studentId), id, request.content());
	}

	@PutMapping("/conversations/{studentId}/state")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void updateState(@PathVariable Long studentId, @RequestBody ChatStateRequest request) {
		chat.update(member(studentId), request);
	}

	@DeleteMapping("/conversations/{studentId}/messages/{id}")
	public ChatMessageResponse delete(@PathVariable Long studentId, @PathVariable Long id) {
		return chat.delete(member(studentId), id);
	}

	private ChatMember member(Long studentId) {
		AuthenticatedUser user = user();

		return chat.staff(showCompanyService.find(user.companyId()), studentId, user.id());
	}

	private static AuthenticatedUser user() {
		return CurrentUser.get()
				.filter(user -> user.companyId() != null)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Seu usuário não está ligado a uma academia."));
	}
}
