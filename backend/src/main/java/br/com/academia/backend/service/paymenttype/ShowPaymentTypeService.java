package br.com.academia.backend.service.paymenttype;

import br.com.academia.backend.dto.resources.PaymentTypeResponse;
import br.com.academia.backend.entity.PaymentType;
import br.com.academia.backend.exception.NotFoundException;
import br.com.academia.backend.repository.PaymentTypeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShowPaymentTypeService {

	private final PaymentTypeRepository paymentTypeRepository;

	public ShowPaymentTypeService(PaymentTypeRepository paymentTypeRepository) {
		this.paymentTypeRepository = paymentTypeRepository;
	}

	@Transactional(readOnly = true)
	public PaymentTypeResponse run(Long id) {
		return PaymentTypeResponse.from(find(id));
	}

	public PaymentType find(Long id) {
		return paymentTypeRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("PaymentType", id));
	}
}
