package br.com.academia.backend.dto;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;

import br.com.academia.backend.dto.LandingSettings.Photo;
import br.com.academia.backend.dto.LandingSettings.Section;
import br.com.academia.backend.dto.LandingSettings.Stat;
import br.com.academia.backend.entity.Configuration;
import br.com.academia.backend.service.landing.LandingSettingsMapper;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class LandingSettingsTest {

	private static final String PHOTO = "0b0f8a52-0000-4000-8000-000000000001.jpg";

	private final LandingSettingsMapper mapper = new LandingSettingsMapper(JsonMapper.builder().build());

	private LandingSettings read(Map<String, Object> values) {
		Configuration configuration = new Configuration();
		configuration.setLandingConfig(values);

		return mapper.read(configuration);
	}

	private static LandingSettings withHiddenStats() {
		return new LandingSettings(true, " Treine aqui ", " ", null, PHOTO, null, "#2563eb", "dark", "poppins", false,
				List.of(new Section("plans", true, " Preços ", null), new Section("stats", false, null, null)),
				List.of(new Stat("10", "anos")), null, List.of(new Photo(PHOTO, null)));
	}

	@Test
	void startsUnpublishedWithEverySection() {
		assertFalse(read(null).published());
		assertEquals(List.of("about", "stats", "highlights", "gallery", "plans", "contact"), read(null).sections().stream().map(Section::id).toList());
	}

	@Test
	void readsPagesSavedBeforeTheEditor() {
		LandingSettings settings = read(Map.of("published", true, "headline", "Oi", "showPlans", true, "showPrices", false));

		assertTrue(settings.published());
		assertEquals("Oi", settings.headline());
		assertFalse(settings.showPrices());
		assertTrue(settings.shows("plans"));
	}

	@Test
	void keepsSavedValuesAndOrder() {
		LandingSettings settings = withHiddenStats();

		assertEquals(settings, read(mapper.write(settings)));
		assertEquals("Treine aqui", settings.headline());
		assertEquals("plans", settings.sections().get(0).id());
		assertEquals("Preços", settings.sections().get(0).title());
		assertEquals(6, settings.sections().size());
		assertEquals(List.of(PHOTO), settings.photoNames());
	}

	@Test
	void hidesContentOfInvisibleSections() {
		assertEquals(1, withHiddenStats().stats().size());
		assertTrue(withHiddenStats().withoutHidden().stats().isEmpty());
		assertEquals(1, withHiddenStats().withoutHidden().gallery().size());
	}
}
