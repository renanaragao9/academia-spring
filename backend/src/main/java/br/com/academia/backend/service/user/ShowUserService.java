package br.com.academia.backend.service.user;

import br.com.academia.backend.dto.resources.UserResponse;
import br.com.academia.backend.entity.User;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

	public User find(Long id) {
		return userRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("User", id));
	}
}
