package br.com.academia.backend.security;

import java.nio.charset.StandardCharsets;

import br.com.academia.backend.service.auth.AuthTokenService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.function.Supplier;

import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.access.intercept.RequestAuthorizationContext;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http, AuthTokenService authTokenService) throws Exception {
		http
				.csrf(AbstractHttpConfigurer::disable)
				.httpBasic(AbstractHttpConfigurer::disable)
				.formLogin(AbstractHttpConfigurer::disable)
				.logout(AbstractHttpConfigurer::disable)
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(requests -> requests
						.requestMatchers("/api/auth/login", "/api/auth/register").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/public/**").permitAll()
						.requestMatchers("/api/tablet/**", "/api/app-student/**").permitAll()
						.requestMatchers("/api/auth/**").authenticated()
						.requestMatchers(HttpMethod.POST, "/api/usage").authenticated()
						.requestMatchers("/api/notifications", "/api/notifications/**").authenticated()
						.requestMatchers("/api/companies/**").hasAuthority(AuthenticatedUser.SUPER_ADMIN)
						.requestMatchers(HttpMethod.GET, "/api/permissions/**").access(SecurityConfig::byPermission)
						.requestMatchers("/api/permissions/**").hasAuthority(AuthenticatedUser.SUPER_ADMIN)
						.requestMatchers("/api/**").access(SecurityConfig::byPermission)
						.anyRequest().permitAll())
				.exceptionHandling(handling -> handling
						.authenticationEntryPoint((request, response, exception) -> writeProblem(response, HttpStatus.UNAUTHORIZED, "Não autenticado."))
						.accessDeniedHandler((request, response, exception) -> writeProblem(response, HttpStatus.FORBIDDEN, "Sem permissão para esta ação.")))
				.addFilterBefore(new BearerTokenFilter(authTokenService), UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}

	@Bean
	public UserDetailsService userDetailsService() {
		return username -> {
			throw new UsernameNotFoundException(username);
		};
	}

	private static AuthorizationDecision byPermission(Supplier<? extends Authentication> authentication, RequestAuthorizationContext context) {
		Authentication current = authentication.get();
		if (current == null || !(current.getPrincipal() instanceof AuthenticatedUser user)) {
			return new AuthorizationDecision(false);
		}
		if (user.superAdmin()) {
			return new AuthorizationDecision(true);
		}

		String[] segments = context.getRequest().getRequestURI().split("/");
		String resource = segments.length > 2 ? segments[2] : "";
		boolean removesPhoto = context.getRequest().getRequestURI().endsWith("/photo") && "DELETE".equals(context.getRequest().getMethod());
		String action = context.getRequest().getRequestURI().endsWith("/pay") || removesPhoto
				? "update"
				: Resources.action(HttpMethod.valueOf(context.getRequest().getMethod()));

		return new AuthorizationDecision(Resources.ALL.contains(resource) && user.permissions().contains(Resources.code(resource, action)));
	}

	private static void writeProblem(jakarta.servlet.http.HttpServletResponse response, HttpStatus status, String detail) throws java.io.IOException {
		response.setStatus(status.value());
		response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
		response.setCharacterEncoding(StandardCharsets.UTF_8.name());
		response.getWriter().write("{\"title\":\"" + status.getReasonPhrase() + "\",\"status\":" + status.value() + ",\"detail\":\"" + detail + "\"}");
	}
}
