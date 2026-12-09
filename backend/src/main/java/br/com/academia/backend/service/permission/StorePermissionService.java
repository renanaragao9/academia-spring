package br.com.academia.backend.service.permission;

import br.com.academia.backend.dto.requests.PermissionRequest;
import br.com.academia.backend.dto.resources.PermissionResponse;
import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.repository.PermissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StorePermissionService {

	private final PermissionRepository permissionRepository;

	public StorePermissionService(PermissionRepository permissionRepository) {
		this.permissionRepository = permissionRepository;
	}

	@Transactional
	public PermissionResponse run(PermissionRequest permissionRequest) {
		Permission permission = new Permission();
		UpdatePermissionService.fill(permission, permissionRequest);

		return PermissionResponse.from(permissionRepository.saveAndFlush(permission));
	}
}
