package br.com.academia.backend.service.role;

import br.com.academia.backend.dto.resources.RoleResponse;
import br.com.academia.backend.entity.Role;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.RoleRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowRoleService {

	private final RoleRepository roleRepository;

	public ShowRoleService(RoleRepository roleRepository) {
		this.roleRepository = roleRepository;
	}

	@Transactional(readOnly = true)
	public RoleResponse run(Long id) {
		return RoleResponse.from(find(id));
	}

	public Role find(Long id) {
		return roleRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Role", id));
	}
}
