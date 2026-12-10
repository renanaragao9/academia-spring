package br.com.academia.backend.tenant;

import java.util.Objects;

import br.com.academia.backend.entity.Company;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.security.CurrentUser;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.orm.jpa.SharedEntityManagerCreator;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class TenantEntityListener {

	private final ObjectProvider<EntityManagerFactory> entityManagerFactory;

	private EntityManager entityManager;

	public TenantEntityListener(ObjectProvider<EntityManagerFactory> entityManagerFactory) {
		this.entityManagerFactory = entityManagerFactory;
	}

	private synchronized EntityManager entityManager() {
		if (entityManager == null) {
			entityManager = SharedEntityManagerCreator.createSharedEntityManager(entityManagerFactory.getObject());
		}

		return entityManager;
	}

	@PostLoad
	public void checkRead(TenantOwned entity) {
		CurrentUser.restricted().ifPresent(user -> {
			Long owner = entity.tenantCompanyId();

			if (owner != null && !owner.equals(user.companyId())) {
				throw new NotFoundException(entity.getClass().getSimpleName(), entity.getId());
			}
		});
	}

	@PrePersist
	public void assign(TenantOwned entity) {
		CurrentUser.restricted().ifPresent(user -> {
			if (entity instanceof TenantRoot root) {
				root.setCompany(user.companyId() == null ? null : entityManager().getReference(Company.class, user.companyId()));
			}
		});
	}

	@PreUpdate
	public void checkWrite(TenantOwned entity) {
		CurrentUser.restricted().ifPresent(user -> {
			if (!Objects.equals(entity.tenantCompanyId(), user.companyId())) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sem permissão para alterar este registro.");
			}
		});
	}
}
