package br.com.academia.backend.service.permission;

import java.util.List;

import br.com.academia.backend.dto.resources.PermissionResponse;
import br.com.academia.backend.repository.PermissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexPermissionService {

	private final PermissionRepository permissionRepository;

	public IndexPermissionService(PermissionRepository permissionRepository) {
		this.permissionRepository = permissionRepository;
	}

	@Transactional(readOnly = true)
	public List<PermissionResponse> run() {
		return permissionRepository.findAll().stream().map(PermissionResponse::from).toList();
	}
}
