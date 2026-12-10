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
public class UpdatePaymentTypeService {

	private final PaymentTypeRepository paymentTypeRepository;

	private final ShowPaymentTypeService showPaymentTypeService;

	private final ShowCompanyService showCompanyService;

	public UpdatePaymentTypeService(
			PaymentTypeRepository paymentTypeRepository,
			ShowPaymentTypeService showPaymentTypeService,
			ShowCompanyService showCompanyService
		) {
			this.paymentTypeRepository = paymentTypeRepository;
			this.showPaymentTypeService = showPaymentTypeService;
			this.showCompanyService = showCompanyService;
		}

	@Transactional
	public PaymentTypeResponse run(Long id, PaymentTypeRequest paymentTypeRequest) {
		PaymentType paymentType = showPaymentTypeService.find(id);
		Company company = paymentTypeRequest.companyId() == null ? null : showCompanyService.find(paymentTypeRequest.companyId());

		fill(paymentType, paymentTypeRequest, company);

		return PaymentTypeResponse.from(paymentTypeRepository.saveAndFlush(paymentType));
	}

	static void fill(PaymentType paymentType, PaymentTypeRequest paymentTypeRequest, Company company) {
		paymentType.setName(paymentTypeRequest.name());
		paymentType.setDescription(paymentTypeRequest.description());

		if (paymentTypeRequest.isActive() != null) {
			paymentType.setActive(paymentTypeRequest.isActive());
		}

		if (company != null) {
			paymentType.setCompany(company);
		}
	}
}
