package br.com.academia.backend.service.community;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Set;
import java.util.stream.LongStream;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.CommunityPost;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.CommunityCommentRepository;
import br.com.academia.backend.repository.CommunityLikeRepository;
import br.com.academia.backend.repository.CommunityPostRepository;
import br.com.academia.backend.repository.StudentRepository;
import br.com.academia.backend.service.student.StudentPhotoService;
import br.com.academia.backend.storage.PhotoStorage;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class CommunityServiceTest {

	private final Company company = mock(Company.class);

	private final CommunityPostRepository posts = mock(CommunityPostRepository.class);

	private final CommunityLikeRepository likes = mock(CommunityLikeRepository.class);

	private final CommunityService service = new CommunityService(posts, mock(CommunityCommentRepository.class), likes, mock(StudentRepository.class), mock(StudentPhotoService.class), mock(PhotoStorage.class));

	private final CommunityMember student = new CommunityMember(company, 7L, null, "/aluno/bff/community/");

	private final CommunityMember staff = CommunityMember.staff(company, 9L);

	CommunityServiceTest() {
		when(company.getId()).thenReturn(1L);
	}

	@Test
	void pagesTheFeedAndHidesTheStaffNameFromStudents() {
		when(posts.feed(eq(1L), anyLong(), any())).thenReturn(LongStream.rangeClosed(1, CommunityService.PAGE + 1).mapToObj(id -> new CommunityPostRepository.Row(
				100 - id, "Oi", null, LocalDateTime.now(), null, null, null, 9L, "Paula", 0, 0)).toList());
		when(likes.likedPosts(any(), any(), any())).thenReturn(Set.of(99L));

		var feed = service.feed(student, null);
		assertThat(feed.posts()).hasSize(CommunityService.PAGE);
		assertThat(feed.nextBefore()).isEqualTo(100L - CommunityService.PAGE);
		assertThat(feed.posts().get(0).liked()).isTrue();
		assertThat(feed.posts().get(0).author().name()).isNull();
		assertThat(feed.posts().get(0).mine()).isFalse();
		assertThat(service.feed(staff, null).posts().get(0).author().name()).isEqualTo("Paula");
	}

	@Test
	void studentDeletesOnlyOwnPosts() {
		CommunityPost post = new CommunityPost();
		post.setStudentId(8L);
		when(posts.findVisible(5L, 1L)).thenReturn(Optional.of(post));

		assertThatThrownBy(() -> service.deletePost(student, 5L)).isInstanceOf(ResponseStatusException.class).hasMessageContaining("403");
		verify(posts, never()).delete(any());
		service.deletePost(staff, 5L);
		verify(posts).delete(post);
	}

	@Test
	void refusesEmptyPostAndPhotoOfWhoNeverPublished() {
		assertThatThrownBy(() -> service.publish(student, "  ", null)).isInstanceOf(ResponseStatusException.class).hasMessageContaining("400");
		assertThatThrownBy(() -> service.studentPhoto(student, 8L)).isInstanceOf(NotFoundException.class);
	}

	@Test
	void showsOnlyFirstAndLastName() {
		assertThat(CommunityService.shortName(" Ana Maria de Souza ")).isEqualTo("Ana Souza");
		assertThat(CommunityService.shortName("Ana")).isEqualTo("Ana");
	}
}
