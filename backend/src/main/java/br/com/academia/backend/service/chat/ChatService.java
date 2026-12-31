package br.com.academia.backend.service.chat;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import br.com.academia.backend.dto.requests.ChatStateRequest;
import br.com.academia.backend.dto.resources.ChatConversationResponse;
import br.com.academia.backend.dto.resources.ChatMessageResponse;
import br.com.academia.backend.dto.resources.ChatPageResponse;
import br.com.academia.backend.dto.resources.ChatPresenceResponse;
import br.com.academia.backend.dto.resources.ChatUnreadResponse;
import br.com.academia.backend.entity.ChatAttachment;
import br.com.academia.backend.entity.ChatConversation;
import br.com.academia.backend.entity.ChatMessage;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Student;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ChatAttachmentRepository;
import br.com.academia.backend.repository.ChatConversationRepository;
import br.com.academia.backend.repository.ChatMessageRepository;
import br.com.academia.backend.repository.StudentRepository;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ChatService {

	static final int PAGE = 30;

	static final int AROUND = 15;

	static final int MAX_CONVERSATIONS = 200;

	static final int MAX_CONTENT = 2000;

	static final int MAX_FILES = 5;

	private static final Set<String> KINDS = Set.of("media", "docs", "audio", "links");

	public record Download(ChatAttachment attachment, byte[] content) {
	}

	private final ChatMessageRepository messages;

	private final ChatAttachmentRepository attachments;

	private final ChatConversationRepository conversations;

	private final StudentRepository students;

	private final ChatFileStorage files;

	private final ChatSocketHandler sockets;

	private final ApplicationEventPublisher events;

	public ChatService(
			ChatMessageRepository messages,
			ChatAttachmentRepository attachments,
			ChatConversationRepository conversations,
			StudentRepository students,
			ChatFileStorage files,
			ChatSocketHandler sockets,
			ApplicationEventPublisher events
	) {
		this.messages = messages;
		this.attachments = attachments;
		this.conversations = conversations;
		this.students = students;
		this.files = files;
		this.sockets = sockets;
		this.events = events;
	}

	public ChatMember staff(Company company, Long studentId, Long userId) {
		return new ChatMember(company, find(company.getId(), studentId), userId);
	}

	public List<ChatConversationResponse> conversations(Long companyId) {
		List<ChatMessageRepository.Conversation> found = messages.conversations(companyId, Limit.of(MAX_CONVERSATIONS));
		Map<Long, List<ChatAttachment>> files = attachments(found.stream().map(row -> row.message().getId()).toList());

		return found.stream()
				.map(row -> new ChatConversationResponse(
						row.studentId(),
						row.studentName(),
						row.studentImagePath() == null ? null : "/bff/students/" + row.studentId() + "/photo?v=" + Integer.toHexString(row.studentImagePath().hashCode()),
						row.studentActive(),
						row.message().getContent(),
						kind(row.message(), files),
						row.message().getDeletedAt() != null,
						row.message().getReadAt() != null,
						row.message().getCreatedAt(),
						row.message().isFromStaff(),
						Math.max(row.unread(), Boolean.TRUE.equals(row.markedUnread()) ? 1 : 0),
						row.pinnedAt() != null,
						row.archivedAt() != null))
				.toList();
	}

	public ChatUnreadResponse unreadByStaff(Long companyId) {
		return new ChatUnreadResponse(messages.unreadByStaff(companyId) + messages.markedUnread(companyId));
	}

	public ChatUnreadResponse unreadByStudent(Student student) {
		return new ChatUnreadResponse(messages.countByCompanyIdAndStudentIdAndFromStaffTrueAndReadAtIsNull(student.getCompany().getId(), student.getId()));
	}

	public ChatPresenceResponse studentsOnline(Long companyId) {
		return new ChatPresenceResponse(true, sockets.onlineStudents(companyId));
	}

	public ChatPresenceResponse staffOnline(Student student) {
		return new ChatPresenceResponse(sockets.isOnline(ChatChannel.staff(student.getCompany().getId())), List.of());
	}

	public ChatPageResponse page(ChatMember member, Long before) {
		return page(member, before == null ? Long.MAX_VALUE : before, false);
	}

	public ChatPageResponse around(ChatMember member, Long messageId) {
		Long id = message(member, messageId).getId();
		List<Long> newer = messages.idsAfter(member.companyId(), member.studentId(), id, Limit.of(AROUND + 1));
		Long last = newer.isEmpty() ? id : newer.get(Math.min(newer.size(), AROUND) - 1);

		return page(member, last + 1, newer.size() > AROUND);
	}

	public ChatPageResponse search(ChatMember member, Long before, String query, String kind) {
		String text = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);
		String wanted = kind != null && KINDS.contains(kind) ? kind : "";
		if (text.isEmpty() && wanted.isEmpty()) {
			return new ChatPageResponse(List.of(), null, false, null);
		}

		String pattern = text.isEmpty() ? "" : "%" + text.replaceAll("([!%_])", "!$1") + "%";
		List<ChatMessageRepository.Row> found = messages.search(
				member.companyId(), member.studentId(), before == null ? Long.MAX_VALUE : before, pattern, wanted, Limit.of(PAGE + 1));

		return new ChatPageResponse(describe(member, found.stream().limit(PAGE).toList()), nextBefore(found), false, null);
	}

	public ChatMessageResponse show(ChatMember member, Long id) {
		return describe(member, messages.rows(member.companyId(), member.studentId(), List.of(id))).stream()
				.findFirst()
				.orElseThrow(() -> new NotFoundException("ChatMessage", id));
	}

	@Transactional
	public ChatMessageResponse send(ChatMember member, String content, Long replyToId, List<MultipartFile> uploads) {
		String text = content == null ? "" : content.strip();
		List<MultipartFile> sent = uploads == null ? List.of() : uploads.stream().filter(file -> !file.isEmpty()).toList();
		if (text.isEmpty() && sent.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escreva algo ou anexe um arquivo.");
		}
		if (text.length() > MAX_CONTENT) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A mensagem deve ter no máximo " + MAX_CONTENT + " caracteres.");
		}
		if (sent.size() > MAX_FILES) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie no máximo " + MAX_FILES + " arquivos por mensagem.");
		}
		ensureActive(member.student());

		ChatMessage message = draft(member, member.studentId(), text);
		message.setReplyToId(reply(member, replyToId));

		return store(member, message, sent.stream().map(file -> files.upload(member.companyId(), file)).toList());
	}

	@Transactional
	public ChatMessageResponse sendGif(ChatMember member, String url, Long replyToId) {
		if (!GifService.isAllowed(url)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "GIF inválido.");
		}
		ensureActive(member.student());

		ChatMessage message = draft(member, member.studentId(), "");
		message.setGifUrl(url);
		message.setReplyToId(reply(member, replyToId));

		return store(member, message, List.of());
	}

	@Transactional
	public void forward(ChatMember member, Long id, Set<Long> studentIds) {
		ChatMessage source = existing(member, id);
		List<ChatAttachment> sources = attachments.findByMessageIdInOrderById(List.of(id));
		List<Student> targets = studentIds.stream().map(studentId -> find(member.companyId(), studentId)).toList();
		targets.forEach(ChatService::ensureActive);

		for (Student target : targets) {
			ChatMessage message = draft(member, target.getId(), source.getContent());
			message.setGifUrl(source.getGifUrl());
			message.setForwarded(true);
			save(member, message, sources.stream().map(attachment -> files.copy(member.companyId(), attachment)).toList());
		}
	}

	@Transactional
	public ChatMessageResponse edit(ChatMember member, Long id, String content) {
		ChatMessage message = existing(member, id);
		if (!isEditable(member, message)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode editar as suas mensagens.");
		}
		String text = content.strip();
		if (text.isEmpty() && attachments.findByMessageIdInOrderById(List.of(id)).isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A mensagem não pode ficar vazia.");
		}
		if (!text.equals(message.getContent())) {
			message.setContent(text);
			message.setEditedAt(LocalDateTime.now());
		}

		return changed(member, message);
	}

	@Transactional
	public ChatMessageResponse delete(ChatMember member, Long id) {
		ChatMessage message = existing(member, id);
		if (message.isFromStaff() != member.isStaff()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode apagar as suas mensagens.");
		}

		List<ChatAttachment> removed = attachments.findByMessageIdInOrderById(List.of(id));
		attachments.deleteAll(removed);
		removed.forEach(files::remove);
		message.setContent("");
		message.setGifUrl(null);
		message.setStaffReaction(null);
		message.setStudentReaction(null);
		message.setDeletedAt(LocalDateTime.now());
		if (message.getReadAt() == null) {
			message.setReadAt(message.getDeletedAt());
		}
		conversations.findByIdAndCompanyId(member.studentId(), member.companyId())
				.filter(conversation -> id.equals(conversation.getPinnedMessageId()))
				.ifPresent(conversation -> conversation.setPinnedMessageId(null));

		return changed(member, message);
	}

	@Transactional
	public ChatMessageResponse react(ChatMember member, Long id, String emoji) {
		ChatMessage message = existing(member, id);
		if (member.isStaff()) {
			message.setStaffReaction(emoji);
		}
		else {
			message.setStudentReaction(emoji);
		}

		return changed(member, message);
	}

	@Transactional
	public void pin(ChatMember member, Long messageId) {
		Long id = messageId == null ? null : existing(member, messageId).getId();
		state(member).setPinnedMessageId(id);
		events.publishEvent(ChatEvent.changed(member, null));
	}

	@Transactional
	public void update(ChatMember member, ChatStateRequest request) {
		ChatConversation conversation = state(member);
		if (request.pinned() != null) {
			conversation.setPinnedAt(request.pinned() ? LocalDateTime.now() : null);
		}
		if (request.archived() != null) {
			conversation.setArchivedAt(request.archived() ? LocalDateTime.now() : null);
			conversation.setPinnedAt(request.archived() ? null : conversation.getPinnedAt());
		}
		if (request.unread() != null) {
			conversation.setMarkedUnread(request.unread());
		}
		events.publishEvent(ChatEvent.changed(member, null));
	}

	@Transactional
	public void read(ChatMember member) {
		boolean isMarked = member.isStaff() && conversations.findByIdAndCompanyId(member.studentId(), member.companyId())
				.filter(ChatConversation::isMarkedUnread)
				.map(conversation -> {
					conversation.setMarkedUnread(false);
					conversations.saveAndFlush(conversation);

					return true;
				})
				.orElse(false);
		int read = messages.markRead(member.companyId(), member.studentId(), !member.isStaff(), LocalDateTime.now());
		if (read > 0 || isMarked) {
			events.publishEvent(ChatEvent.changed(member, null));
		}
	}

	public Download download(ChatMember member, Long id) {
		ChatAttachment attachment = attachments.findById(id).orElseThrow(() -> new NotFoundException("ChatAttachment", id));
		message(member, attachment.getMessageId());

		return new Download(attachment, files.download(attachment));
	}

	private ChatPageResponse page(ChatMember member, Long before, boolean hasNewer) {
		List<ChatMessageRepository.Row> found = messages.page(member.companyId(), member.studentId(), before, Limit.of(PAGE + 1));
		ChatMessageResponse pinned = conversations.findByIdAndCompanyId(member.studentId(), member.companyId())
				.map(ChatConversation::getPinnedMessageId)
				.map(id -> show(member, id))
				.orElse(null);

		return new ChatPageResponse(
				describe(member, found.stream().limit(PAGE).sorted(Comparator.comparing(row -> row.message().getId())).toList()),
				nextBefore(found),
				hasNewer,
				pinned);
	}

	private static Long nextBefore(List<ChatMessageRepository.Row> found) {
		return found.size() > PAGE ? found.get(PAGE - 1).message().getId() : null;
	}

	private ChatMessageResponse store(ChatMember member, ChatMessage message, List<ChatAttachment> uploaded) {
		save(member, message, uploaded);

		return show(member, message.getId());
	}

	private void save(ChatMember member, ChatMessage message, List<ChatAttachment> uploaded) {
		Long id = messages.saveAndFlush(message).getId();
		uploaded.forEach(attachment -> attachment.setMessageId(id));
		attachments.saveAllAndFlush(uploaded);
		conversations.findByIdAndCompanyId(message.getStudentId(), member.companyId())
				.ifPresent(conversation -> conversation.setArchivedAt(null));
		events.publishEvent(ChatEvent.created(member, message.getStudentId(), id));
	}

	private ChatMessageResponse changed(ChatMember member, ChatMessage message) {
		messages.saveAndFlush(message);
		events.publishEvent(ChatEvent.changed(member, message.getId()));

		return show(member, message.getId());
	}

	private static ChatMessage draft(ChatMember member, Long studentId, String content) {
		ChatMessage message = new ChatMessage();
		message.setCompany(member.company());
		message.setStudentId(studentId);
		message.setUserId(member.userId());
		message.setFromStaff(member.isStaff());
		message.setContent(content);

		return message;
	}

	private Long reply(ChatMember member, Long replyToId) {
		return replyToId == null ? null : existing(member, replyToId).getId();
	}

	private ChatConversation state(ChatMember member) {
		return conversations.findByIdAndCompanyId(member.studentId(), member.companyId()).orElseGet(() -> {
			ChatConversation conversation = new ChatConversation();
			conversation.setId(member.studentId());
			conversation.setCompany(member.company());

			return conversations.save(conversation);
		});
	}

	private List<ChatMessageResponse> describe(ChatMember member, List<ChatMessageRepository.Row> rows) {
		Set<Long> replyIds = rows.stream().map(row -> row.message().getReplyToId()).filter(Objects::nonNull).collect(Collectors.toSet());
		Map<Long, ChatMessageRepository.Row> replies = replyIds.isEmpty()
				? Map.of()
				: messages.rows(member.companyId(), member.studentId(), replyIds).stream().collect(Collectors.toMap(row -> row.message().getId(), Function.identity()));
		Set<Long> ids = rows.stream().map(row -> row.message().getId()).collect(Collectors.toSet());
		ids.addAll(replyIds);
		Map<Long, List<ChatAttachment>> found = attachments(ids);

		return rows.stream().map(row -> describe(member, row, row.message().getReplyToId() == null ? null : replies.get(row.message().getReplyToId()), found)).toList();
	}

	private static ChatMessageResponse describe(ChatMember member, ChatMessageRepository.Row row, ChatMessageRepository.Row reply, Map<Long, List<ChatAttachment>> files) {
		ChatMessage message = row.message();
		boolean isDeleted = message.getDeletedAt() != null;

		return new ChatMessageResponse(
				message.getId(),
				message.getContent(),
				message.getCreatedAt(),
				message.isFromStaff() == member.isStaff(),
				message.getReadAt() != null,
				member.isStaff() ? row.userName() : null,
				message.getEditedAt() != null && !isDeleted,
				isDeleted,
				message.isForwarded(),
				!isDeleted && isEditable(member, message),
				message.getGifUrl(),
				member.isStaff() ? message.getStaffReaction() : message.getStudentReaction(),
				member.isStaff() ? message.getStudentReaction() : message.getStaffReaction(),
				reply == null || isDeleted ? null : new ChatMessageResponse.Reply(
						reply.message().getId(),
						reply.message().getContent(),
						reply.message().isFromStaff() == member.isStaff(),
						member.isStaff() ? reply.userName() : null,
						reply.message().getDeletedAt() != null,
						kind(reply.message(), files)),
				files.getOrDefault(message.getId(), List.of()).stream()
						.map(file -> new ChatMessageResponse.Attachment(file.getId(), file.getName(), file.getMime(), file.getSize(), member.attachmentPath(file.getId())))
						.toList());
	}

	private static boolean isEditable(ChatMember member, ChatMessage message) {
		return message.getGifUrl() == null
				&& message.isFromStaff() == member.isStaff()
				&& Objects.equals(message.getUserId(), member.userId());
	}

	private Map<Long, List<ChatAttachment>> attachments(Collection<Long> messageIds) {
		return messageIds.isEmpty()
				? Map.of()
				: attachments.findByMessageIdInOrderById(messageIds).stream().collect(Collectors.groupingBy(ChatAttachment::getMessageId));
	}

	private static String kind(ChatMessage message, Map<Long, List<ChatAttachment>> files) {
		if (message.getGifUrl() != null) {
			return "gif";
		}
		List<ChatAttachment> found = files.getOrDefault(message.getId(), List.of());

		return found.isEmpty() ? null : ChatFileType.kind(found.get(0).getMime());
	}

	private ChatMessage message(ChatMember member, Long id) {
		return messages.findByIdAndCompanyIdAndStudentId(id, member.companyId(), member.studentId())
				.orElseThrow(() -> new NotFoundException("ChatMessage", id));
	}

	private ChatMessage existing(ChatMember member, Long id) {
		ChatMessage message = message(member, id);
		if (message.getDeletedAt() != null) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Esta mensagem foi apagada.");
		}

		return message;
	}

	private static void ensureActive(Student student) {
		if (!student.isActive()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Aluno inativo não recebe mensagens.");
		}
	}

	private Student find(Long companyId, Long studentId) {
		return students.findByIdAndCompanyId(studentId, companyId).orElseThrow(() -> new NotFoundException("Student", studentId));
	}
}
