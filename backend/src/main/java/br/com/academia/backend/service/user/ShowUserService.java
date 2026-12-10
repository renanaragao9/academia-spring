package br.com.academia.backend.service.user;

import br.com.academia.backend.dto.resources.UserResponse;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.UserRepository;
import br.com.academia.backend.security.CurrentUser;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ShowUserService {

	private final UserRepository userRepository;

	public ShowUserService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@Transactional(readOnly = true)
	public UserResponse run(Long id) {
		return UserResponse.from(find(id));
	}

	public User current() {
		return find(CurrentUser.get().orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Não autenticado.")).id());
	}

	public User find(Long id) {
		return userRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("User", id));
	}
}
