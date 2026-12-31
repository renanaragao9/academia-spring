package br.com.academia.backend.service.plantype;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.MonthlyFeeRepository;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeletePlanTypeService {

	private final ShowPlanTypeService showPlanTypeService;
	private final MonthlyFeeRepository monthlyFeeRepository;

	public DeletePlanTypeService(
			ShowPlanTypeService showPlanTypeService,
			MonthlyFeeRepository monthlyFeeRepository
	) {
		this.showPlanTypeService = showPlanTypeService;
		this.monthlyFeeRepository = monthlyFeeRepository;
	}

	@Transactional
	public void run(Long id) {
		if (monthlyFeeRepository.existsByPlanTypeId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Plano usado em mensalidades. Desative em vez de apagar.");
		}
		showPlanTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
