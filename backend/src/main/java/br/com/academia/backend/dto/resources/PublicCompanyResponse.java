package br.com.academia.backend.dto.resources;

import java.math.BigDecimal;
import java.util.List;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.entity.Company;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.entity.PlanType;

public record PublicCompanyResponse(
	String slug,
	String name,
	LandingSettings settings,
	String description,
	String openingHours,
	String primaryColor,
	String photoVersion,
	String email,
	String phone,
	String whatsapp,
	String zipCode,
	String address,
	String number,
	String complement,
	String neighborhood,
	String city,
	String state,
	String website,
	String instagram,
	String facebook,
	String youtube,
	List<Plan> plans
) {

	public record Plan(Long id, String name, String description, BigDecimal amount, Short periodDays) {
	}

	public static PublicCompanyResponse from(Company company, Configuration configuration, LandingSettings settings, List<PlanType> planTypes, boolean hidesPrivate) {
		return new PublicCompanyResponse(
				company.getSlug(),
				configuration.getName(),
				settings,
				settings.shows(LandingSettings.ABOUT) || !hidesPrivate ? configuration.getDescription() : null,
				configuration.getOpeningHours(),
				configuration.getPrimaryColor(),
				company.getLogoPath() == null ? null : Integer.toHexString(company.getLogoPath().hashCode()),
				configuration.getEmail(),
				configuration.getPhone(),
				configuration.getWhatsapp(),
				configuration.getZipCode(),
				configuration.getAddress(),
				configuration.getNumber(),
				configuration.getComplement(),
				configuration.getNeighborhood(),
				configuration.getCity(),
				configuration.getState(),
				configuration.getWebsite(),
				configuration.getInstagram(),
				configuration.getFacebook(),
				configuration.getYoutube(),
				planTypes.stream()
						.map(plan -> new Plan(plan.getId(), plan.getName(), plan.getDescription(), settings.showPrices() || !hidesPrivate ? plan.getAmountBase() : null, plan.getPeriodDays()))
						.toList());
	}
}
