package br.com.academia.backend.service.permission;

import br.com.academia.backend.dto.requests.PermissionRequest;
import br.com.academia.backend.dto.resources.PermissionResponse;
import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.repository.PermissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdatePermissionService {

	private final PermissionRepository permissionRepository;

	private final ShowPermissionService showPermissionService;

	public UpdatePermissionService(
			PermissionRepository permissionRepository,
			ShowPermissionService showPermissionService
		) {
			this.permissionRepository = permissionRepository;
			this.showPermissionService = showPermissionService;
		}

	@Transactional
	public PermissionResponse run(Long id, PermissionRequest permissionRequest) {
		Permission permission = showPermissionService.find(id);

		fill(permission, permissionRequest);

		return PermissionResponse.from(permissionRepository.saveAndFlush(permission));
	}

	static void fill(Permission permission, PermissionRequest permissionRequest) {
		permission.setName(permissionRequest.name());
		permission.setCode(permissionRequest.code());
		permission.setGroup(permissionRequest.group());
		permission.setDescription(permissionRequest.description());
	}
}
