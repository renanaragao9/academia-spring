package br.com.academia.backend.service.trainingsheet;

import br.com.academia.backend.dto.requests.FullTrainingSheetRequest;
import br.com.academia.backend.dto.requests.TrainingSheetRequest;
import br.com.academia.backend.dto.resources.FullTrainingSheetResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UpdateFullTrainingSheetService {
	private final UpdateTrainingSheetService updateTrainingSheetService;
	private final ShowTrainingSheetService showTrainingSheetService;
	private final SyncTrainingSheetDivisionsService syncTrainingSheetDivisionsService;

	public UpdateFullTrainingSheetService(
			UpdateTrainingSheetService updateTrainingSheetService,
			ShowTrainingSheetService showTrainingSheetService,
			SyncTrainingSheetDivisionsService syncTrainingSheetDivisionsService
	) {
		this.updateTrainingSheetService = updateTrainingSheetService;
		this.showTrainingSheetService = showTrainingSheetService;
		this.syncTrainingSheetDivisionsService = syncTrainingSheetDivisionsService;
	}

	@Transactional
	public FullTrainingSheetResponse run(Long id, FullTrainingSheetRequest request) {
		updateTrainingSheetService.run(id, new TrainingSheetRequest(
				request.name(), request.startDate(), request.endDate(), request.isActive(),
				request.studentId(), request.companyId()));
		return syncTrainingSheetDivisionsService.run(showTrainingSheetService.find(id), request.divisions());
	}
}
