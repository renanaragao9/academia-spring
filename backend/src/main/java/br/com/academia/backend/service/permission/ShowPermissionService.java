package br.com.academia.backend.service.permission;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import br.com.academia.backend.dto.resources.PermissionResponse;
import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.PermissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowPermissionService {

	private final PermissionRepository permissionRepository;

	public ShowPermissionService(PermissionRepository permissionRepository) {
		this.permissionRepository = permissionRepository;
	}

	@Transactional(readOnly = true)
	public PermissionResponse run(Long id) {
		return PermissionResponse.from(find(id));
	}

	public Permission find(Long id) {
		return permissionRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Permission", id));
	}

	public Set<Permission> findAll(Collection<Long> ids) {
		List<Permission> found = permissionRepository.findAllById(ids);
		Set<Long> foundIds = new HashSet<>();
		found.forEach(permission -> foundIds.add(permission.getId()));

		ids.stream()
				.filter(id -> !foundIds.contains(id))
				.findFirst()
				.ifPresent(id -> {
					throw new NotFoundException("Permission", id);
				});

		return new HashSet<>(found);
	}
}
