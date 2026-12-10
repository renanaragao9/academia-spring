package br.com.academia.backend.config;

import br.com.academia.backend.tenant.TenantFilterInterceptor;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

	private final TenantFilterInterceptor tenantFilterInterceptor;

	public WebConfig(TenantFilterInterceptor tenantFilterInterceptor) {
		this.tenantFilterInterceptor = tenantFilterInterceptor;
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(tenantFilterInterceptor).addPathPatterns("/api/**").order(100);
	}
}
