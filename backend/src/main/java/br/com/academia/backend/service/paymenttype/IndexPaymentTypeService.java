package br.com.academia.backend.service.paymenttype;

import java.util.List;

import br.com.academia.backend.dto.resources.PaymentTypeResponse;
import br.com.academia.backend.repository.PaymentTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndexPaymentTypeService {

	private final PaymentTypeRepository paymentTypeRepository;

	public IndexPaymentTypeService(PaymentTypeRepository paymentTypeRepository) {
		this.paymentTypeRepository = paymentTypeRepository;
	}

	@Transactional(readOnly = true)
	public List<PaymentTypeResponse> run() {
		return paymentTypeRepository.findAll().stream().map(PaymentTypeResponse::from).toList();
	}
}
