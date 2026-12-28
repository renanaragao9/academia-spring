package br.com.academia.backend.security;

import br.com.academia.backend.entity.Permission;
import br.com.academia.backend.repository.PermissionRepository;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(1)
public class PermissionSeeder implements ApplicationRunner {

	private final PermissionRepository permissionRepository;

	public PermissionSeeder(PermissionRepository permissionRepository) {
		this.permissionRepository = permissionRepository;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		for (String resource : Resources.ALL) {
			for (String action : Resources.ACTIONS) {
				String code = Resources.code(resource, action);

				if (!permissionRepository.existsByCode(code)) {
					Permission permission = new Permission();
					permission.setName(code);
					permission.setCode(code);
					permission.setGroup(resource);
					permissionRepository.save(permission);
				}
			}
		}
	}
}
