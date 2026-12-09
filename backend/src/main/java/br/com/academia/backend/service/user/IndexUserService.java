package br.com.academia.backend.service.user;

import java.util.List;

import br.com.academia.backend.dto.resources.UserResponse;
import br.com.academia.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexUserService {

	private final UserRepository userRepository;

	public IndexUserService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@Transactional(readOnly = true)
	public List<UserResponse> run() {
		return userRepository.findAll().stream().map(UserResponse::from).toList();
	}
}
