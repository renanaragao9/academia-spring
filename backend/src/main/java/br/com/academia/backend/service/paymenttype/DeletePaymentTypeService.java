package br.com.academia.backend.service.paymenttype;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeletePaymentTypeService {

	private final ShowPaymentTypeService showPaymentTypeService;

	public DeletePaymentTypeService(ShowPaymentTypeService showPaymentTypeService) {
		this.showPaymentTypeService = showPaymentTypeService;
	}

	@Transactional
	public void run(Long id) {
		showPaymentTypeService.find(id).setDeletedAt(LocalDateTime.now());
	}
}
