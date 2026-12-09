package br.com.academia.backend.service.role;

import java.util.List;

import br.com.academia.backend.dto.resources.RoleResponse;
import br.com.academia.backend.repository.RoleRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexRoleService {

	private final RoleRepository roleRepository;

	public IndexRoleService(RoleRepository roleRepository) {
		this.roleRepository = roleRepository;
	}

	@Transactional(readOnly = true)
	public List<RoleResponse> run() {
		return roleRepository.findAll().stream().map(RoleResponse::from).toList();
	}
}
