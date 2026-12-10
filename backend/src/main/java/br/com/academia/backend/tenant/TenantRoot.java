package br.com.academia.backend.tenant;

import br.com.academia.backend.entity.Company;

public interface TenantRoot extends TenantOwned {

	Company getCompany();

	void setCompany(Company company);

	@Override
	default Long tenantCompanyId() {
		Company company = getCompany();

		return company == null ? null : company.getId();
	}
}
