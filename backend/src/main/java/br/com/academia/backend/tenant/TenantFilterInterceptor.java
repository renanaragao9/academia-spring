package br.com.academia.backend.tenant;

import br.com.academia.backend.security.CurrentUser;
import jakarta.persistence.EntityManager;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.hibernate.Session;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class TenantFilterInterceptor implements HandlerInterceptor {

	private final EntityManager entityManager;

	public TenantFilterInterceptor(EntityManager entityManager) {
		this.entityManager = entityManager;
	}

	@Override
	public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
		CurrentUser.restricted().ifPresent(user -> entityManager.unwrap(Session.class)
				.enableFilter("tenant")
				.setParameter("companyId", user.companyId() == null ? -1L : user.companyId()));

		return true;
	}
}
