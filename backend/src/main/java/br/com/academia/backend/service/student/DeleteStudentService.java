package br.com.academia.backend.service.student;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import br.com.academia.backend.repository.MonthlyFeeRepository;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteStudentService {

	private final ShowStudentService showStudentService;
	private final MonthlyFeeRepository monthlyFeeRepository;

	public DeleteStudentService(
			ShowStudentService showStudentService,
			MonthlyFeeRepository monthlyFeeRepository
	) {
		this.showStudentService = showStudentService;
		this.monthlyFeeRepository = monthlyFeeRepository;
	}

	@Transactional
	public void run(Long id) {
		if (monthlyFeeRepository.existsByStudentIdAndStatus(id, "pending")) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Aluno tem mensalidades pendentes. Receba ou cancele antes de apagar.");
		}
		showStudentService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
