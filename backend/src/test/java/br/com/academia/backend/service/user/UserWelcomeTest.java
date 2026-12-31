package br.com.academia.backend.service.user;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.academia.backend.dto.requests.UserRequest;
import br.com.academia.backend.mail.EmailTemplate;
import br.com.academia.backend.repository.UserRepository;
import br.com.academia.backend.service.company.ShowCompanyService;
import br.com.academia.backend.service.role.ShowRoleService;

import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;

class UserWelcomeTest {

	private static final UserRegistered USER = new UserRegistered(null, "Ana Beatriz", "ana@example.com", null, "Xy7pQm2Ka9");

	private static ApplicationEventPublisher store(String status) {
		UserRepository repository = mock(UserRepository.class);
		when(repository.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));
		ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
		new StoreUserService(repository, mock(ShowCompanyService.class), mock(ShowRoleService.class), mock(PasswordEncoder.class), events)
				.run(new UserRequest("Ana Beatriz", "ana@example.com", null, status, "Xy7pQm2Ka9", null, null, null, null));
		return events;
	}

	@Test
	void announcesOnlyActiveUsers() {
		verify(store("active")).publishEvent(USER);
		verify(store("inactive"), never()).publishEvent(any(Object.class));
	}

	@Test
	void showsTheAccessDataInBothVersions() {
		var content = UserWelcomeMailer.content(USER);

		assertEquals("Boas-vindas, Ana!", content.title());
		assertTrue(content.asText().contains("Senha: Xy7pQm2Ka9"));
		assertTrue(new EmailTemplate().render("FiqueFino", content).contains("Xy7pQm2Ka9"));
		assertFalse(USER.toString().contains("Xy7pQm2Ka9"));
	}
}
