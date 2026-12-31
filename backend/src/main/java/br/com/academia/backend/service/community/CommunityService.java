package br.com.academia.backend.service.community;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

import br.com.academia.backend.dto.resources.CommunityAuthorResponse;
import br.com.academia.backend.dto.resources.CommunityCommentResponse;
import br.com.academia.backend.dto.resources.CommunityFeedResponse;
import br.com.academia.backend.dto.resources.CommunityHighlightsResponse;
import br.com.academia.backend.dto.resources.CommunityLikeResponse;
import br.com.academia.backend.dto.resources.CommunityPostResponse;
import br.com.academia.backend.entity.CommunityComment;
import br.com.academia.backend.entity.CommunityPost;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.CommunityCommentRepository;
import br.com.academia.backend.repository.CommunityLikeRepository;
import br.com.academia.backend.repository.CommunityPostRepository;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.service.student.StudentPhotoService;
import br.com.academia.backend.storage.PhotoStorage;

import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommunityService {

	static final int PAGE = 15;

	static final int MAX_COMMENTS = 200;

	static final int MAX_CONTENT = 2000;

	static final int NOTICES = 3;

	private static final String FOLDER = "community";

	private final CommunityPostRepository posts;

	private final CommunityCommentRepository comments;

	private final CommunityLikeRepository likes;

	private final StudentRepository students;

	private final StudentPhotoService studentPhotoService;

	private final PhotoStorage photoStorage;

	public CommunityService(
			CommunityPostRepository posts,
			CommunityCommentRepository comments,
			CommunityLikeRepository likes,
			StudentRepository students,
			StudentPhotoService studentPhotoService,
			PhotoStorage photoStorage
	) {
		this.posts = posts;
		this.comments = comments;
		this.likes = likes;
		this.students = students;
		this.studentPhotoService = studentPhotoService;
		this.photoStorage = photoStorage;
	}

	public CommunityFeedResponse feed(CommunityMember member, Long before) {
		List<CommunityPostRepository.Row> found = posts.feed(member.company().getId(), before == null ? Long.MAX_VALUE : before, Limit.of(PAGE + 1));
		List<CommunityPostRepository.Row> page = found.stream().limit(PAGE).toList();
		Set<Long> liked = page.isEmpty()
				? Set.of()
				: likes.likedPosts(page.stream().map(CommunityPostRepository.Row::id).toList(), member.studentId(), member.userId());

		return new CommunityFeedResponse(
				page.stream().map(row -> post(member, row, liked.contains(row.id()))).toList(),
				found.size() > PAGE ? page.get(PAGE - 1).id() : null);
	}

	public CommunityHighlightsResponse highlights(CommunityMember member) {
		StudentMilestones milestones = milestones(member);

		return new CommunityHighlightsResponse(
				people(member, milestones.birthdays()),
				people(member, milestones.veterans()),
				people(member, milestones.newcomers()),
				posts.findByCompanyIdAndStudentIdIsNullOrderByIdDesc(member.company().getId(), Limit.of(NOTICES)).stream()
						.map(post -> new CommunityHighlightsResponse.Notice(post.getId(), post.getContent(), imagePath(member, post.getId(), post.getImagePath()), post.getCreatedAt()))
						.toList());
	}

	public CommunityPostResponse publish(CommunityMember member, String content, MultipartFile file) {
		String text = content == null ? "" : content.strip();
		boolean hasFile = file != null && !file.isEmpty();
		if (text.isEmpty() && !hasFile) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escreva algo ou escolha uma foto.");
		}
		if (text.length() > MAX_CONTENT) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O texto deve ter no máximo " + MAX_CONTENT + " caracteres.");
		}

		CommunityPost post = new CommunityPost();
		post.setCompany(member.company());
		post.setStudentId(member.studentId());
		post.setUserId(member.userId());
		post.setContent(text);
		post.setImagePath(hasFile ? photoStorage.upload(FOLDER, member.company().getId(), file) : null);
		Long id = posts.saveAndFlush(post).getId();

		return posts.feed(member.company().getId(), id + 1, Limit.of(1)).stream()
				.map(row -> post(member, row, false))
				.findFirst()
				.orElseThrow(() -> new NotFoundException("CommunityPost", id));
	}

	public void deletePost(CommunityMember member, Long id) {
		CommunityPost post = visible(member, id);
		ensureCanDelete(member, post.getStudentId());
		posts.delete(post);
		photoStorage.remove(FOLDER, member.company().getId(), post.getImagePath());
	}

	public CommunityLikeResponse like(CommunityMember member, Long id, boolean liked) {
		Long postId = visible(member, id).getId();
		if (liked) {
			likes.like(postId, member.studentId(), member.userId());
		}
		else {
			likes.unlike(postId, member.studentId(), member.userId());
		}

		return new CommunityLikeResponse(liked, likes.countByPostId(postId));
	}

	public List<CommunityCommentResponse> comments(CommunityMember member, Long id) {
		return comments.latest(visible(member, id).getId(), Limit.of(MAX_COMMENTS)).stream()
				.sorted(Comparator.comparing(CommunityCommentRepository.Row::id))
				.map(row -> comment(member, row))
				.toList();
	}

	public List<CommunityCommentResponse> comment(CommunityMember member, Long id, String content) {
		CommunityComment comment = new CommunityComment();
		comment.setPost(visible(member, id));
		comment.setStudentId(member.studentId());
		comment.setUserId(member.userId());
		comment.setContent(content.strip());
		comments.saveAndFlush(comment);

		return comments(member, id);
	}

	public void deleteComment(CommunityMember member, Long id) {
		CommunityComment comment = comments.findByIdAndPostCompanyId(id, member.company().getId())
				.orElseThrow(() -> new NotFoundException("CommunityComment", id));
		ensureCanDelete(member, comment.getStudentId());
		comments.delete(comment);
	}

	public PhotoStorage.Photo image(CommunityMember member, Long id) {
		return photoStorage.download(FOLDER, member.company().getId(), visible(member, id).getImagePath());
	}

	public PhotoStorage.Photo studentPhoto(CommunityMember member, Long studentId) {
		Long companyId = member.company().getId();
		boolean isVisible = posts.existsByCompanyIdAndStudentId(companyId, studentId)
				|| comments.existsByPostCompanyIdAndStudentId(companyId, studentId)
				|| milestones(member).includes(studentId);
		if (!isVisible) {
			throw new NotFoundException("Photo", studentId);
		}

		return studentPhotoService.download(studentId);
	}

	private StudentMilestones milestones(CommunityMember member) {
		return StudentMilestones.of(students.milestones(member.company().getId()), LocalDate.now());
	}

	private static List<CommunityHighlightsResponse.Person> people(CommunityMember member, List<StudentMilestones.Entry> entries) {
		return entries.stream()
				.map(entry -> new CommunityHighlightsResponse.Person(
						author(member, entry.student().id(), entry.student().name(), entry.student().imagePath(), null),
						entry.date()))
				.toList();
	}

	private static String imagePath(CommunityMember member, Long postId, String path) {
		return path == null ? null : member.mediaPrefix() + "posts/" + postId + "/image";
	}

	private CommunityPost visible(CommunityMember member, Long id) {
		return posts.findVisible(id, member.company().getId()).orElseThrow(() -> new NotFoundException("CommunityPost", id));
	}

	private static void ensureCanDelete(CommunityMember member, Long authorStudentId) {
		if (!member.isStaff() && !member.studentId().equals(authorStudentId)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode apagar o que publicou.");
		}
	}

	private static CommunityPostResponse post(CommunityMember member, CommunityPostRepository.Row row, boolean liked) {
		return new CommunityPostResponse(
				row.id(),
				row.content(),
				imagePath(member, row.id(), row.imagePath()),
				row.createdAt(),
				author(member, row.studentId(), row.studentName(), row.studentImagePath(), row.userName()),
				row.likes(),
				row.comments(),
				liked,
				member.wrote(row.studentId(), row.userId()));
	}

	private static CommunityCommentResponse comment(CommunityMember member, CommunityCommentRepository.Row row) {
		return new CommunityCommentResponse(
				row.id(),
				row.content(),
				row.createdAt(),
				author(member, row.studentId(), row.studentName(), row.studentImagePath(), row.userName()),
				member.wrote(row.studentId(), row.userId()));
	}

	private static CommunityAuthorResponse author(CommunityMember member, Long studentId, String studentName, String studentImagePath, String userName) {
		if (studentId == null) {
			return new CommunityAuthorResponse(null, member.isStaff() ? userName : null, null, true);
		}

		return new CommunityAuthorResponse(
				studentId,
				member.isStaff() ? studentName : shortName(studentName),
				studentImagePath == null ? null : member.mediaPrefix() + "students/" + studentId + "/photo?v=" + Integer.toHexString(studentImagePath.hashCode()),
				false);
	}

	static String shortName(String name) {
		String[] parts = name.strip().split("\\s+");

		return parts.length == 1 ? parts[0] : parts[0] + " " + parts[parts.length - 1];
	}
}
