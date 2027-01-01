package br.com.academia.backend.service.tablet;

import java.util.List;

import br.com.academia.backend.dto.requests.TabletRequest;
import br.com.academia.backend.dto.resources.ActivatedTabletResponse;
import br.com.academia.backend.dto.resources.TabletResponse;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.Tablet;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.ConfigurationRepository;
import br.com.academia.backend.repository.TabletRepository;
import br.com.academia.backend.security.AuthenticatedUser;
import br.com.academia.backend.security.CurrentUser;
import br.com.academia.backend.service.auth.AuthTokenService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TabletService {

	private final TabletRepository tabletRepository;

	private final ConfigurationRepository configurationRepository;

	public TabletService(TabletRepository tabletRepository, ConfigurationRepository configurationRepository) {
		this.tabletRepository = tabletRepository;
		this.configurationRepository = configurationRepository;
	}

	@Transactional(readOnly = true)
	public List<TabletResponse> index() {
		return tabletRepository.findByCompanyIdOrderByNameAscIdAsc(companyId()).stream().map(TabletResponse::from).toList();
	}

	@Transactional
	public ActivatedTabletResponse activate(TabletRequest request) {
		Configuration configuration = configurationRepository.findFirstByCompanyIdOrderById(companyId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Salve as configurações da academia antes de ativar um totem."));
		String token = AuthTokenService.generate();
		Tablet tablet = new Tablet();
		tablet.setName(request.name().trim());
		tablet.setTokenHash(AuthTokenService.hash(token));
		tablet.setCompany(configuration.getCompany());

		return new ActivatedTabletResponse(TabletResponse.from(tabletRepository.save(tablet)), token);
	}

	@Transactional
	public void delete(Long id) {
		Tablet tablet = tabletRepository.findById(id)
				.filter(found -> found.tenantCompanyId().equals(companyId()))
				.orElseThrow(() -> new NotFoundException("Totem", id));
		tabletRepository.delete(tablet);
	}

	private static Long companyId() {
		return CurrentUser.get().map(AuthenticatedUser::companyId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Seu usuário não está ligado a uma academia."));
	}
}
