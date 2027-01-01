package br.com.academia.backend.dto.requests;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.Set;
import java.util.stream.Collectors;

import br.com.academia.backend.dto.LandingSettings;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class LandingSettingsRequestTest {

	private final JsonMapper mapper = JsonMapper.builder().build();

	private static Set<String> invalidFields(LandingSettingsRequest request) {
		try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
			Validator validator = factory.getValidator();

			return validator.validate(request).stream().map(violation -> violation.getPropertyPath().toString()).collect(Collectors.toSet());
		}
	}

	@Test
	void acceptsBlankFieldsAndKeepsEveryValue() {
		String json = """
				{"published": true, "headline": " Treine aqui ", "subtitle": " ", "heroPhoto": "", "color": "", "theme": "dark", "font": "poppins",
				"showPrices": false, "sections": [{"id": "plans", "visible": true, "title": " Preços "}],
				"stats": [null, {"value": "10", "label": "anos"}], "highlights": [{"title": "Sauna", "text": " "}], "gallery": null}
				""";
		LandingSettingsRequest request = mapper.readValue(json, LandingSettingsRequest.class);

		assertEquals(Set.of(), invalidFields(request));
		assertEquals(mapper.readValue(json, LandingSettings.class), request.toSettings());
		assertEquals("Treine aqui", request.toSettings().headline());
		assertNull(request.toSettings().heroPhoto());
	}

	@Test
	void reportsInvalidFieldsByName() {
		LandingSettingsRequest request = mapper.readValue("""
				{"headline": "%s", "heroPhoto": "../foto.jpg", "color": "azul", "theme": "neon", "font": "arial",
				"stats": [{"value": "", "label": "anos"}], "gallery": [{"name": "foto.jpg"}]}
				""".formatted("a".repeat(121)), LandingSettingsRequest.class);

		assertEquals(Set.of("headline", "heroPhoto", "color", "theme", "font", "stats[0].value", "gallery[0].name"), invalidFields(request));
	}
}
