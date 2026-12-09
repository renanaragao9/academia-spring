package br.com.academia.backend.service.paymenttype;

import br.com.academia.backend.dto.requests.PaymentTypeRequest;
import br.com.academia.backend.dto.resources.PaymentTypeResponse;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.PaymentType;
import br.com.academia.backend.repository.PaymentTypeRepository;
import br.com.academia.backend.service.company.ShowCompanyService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StorePaymentTypeService {

	private final PaymentTypeRepository paymentTypeRepository;

	private final ShowCompanyService showCompanyService;

	public StorePaymentTypeService(
			PaymentTypeRepository paymentTypeRepository,
			ShowCompanyService showCompanyService
		) {
			this.paymentTypeRepository = paymentTypeRepository;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public PaymentTypeResponse run(PaymentTypeRequest paymentTypeRequest) {
		Company company = paymentTypeRequest.companyId() == null ? null : showCompanyService.find(paymentTypeRequest.companyId());

		PaymentType paymentType = new PaymentType();
		UpdatePaymentTypeService.fill(paymentType, paymentTypeRequest, company);

		return PaymentTypeResponse.from(paymentTypeRepository.saveAndFlush(paymentType));
	}
}
