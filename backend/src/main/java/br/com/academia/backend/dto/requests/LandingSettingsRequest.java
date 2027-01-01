package br.com.academia.backend.dto.requests;

import java.util.List;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.storage.PhotoStorage;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record LandingSettingsRequest(
	Boolean published,
	@Size(max = 120) String headline,
	@Size(max = 300) String subtitle,
	@Size(max = 40) String buttonLabel,
	@Pattern(regexp = PhotoStorage.NAME) String heroPhoto,
	@Size(max = 3000) String aboutText,
	@Pattern(regexp = "#[0-9a-f]{6}") String color,
	@Pattern(regexp = "system|light|dark") String theme,
	@Pattern(regexp = "geist|poppins|montserrat|nunito|oswald") String font,
	Boolean showPrices,
	@Valid List<LandingSettings.Section> sections,
	@Size(max = 4) @Valid List<LandingSettings.Stat> stats,
	@Size(max = 6) @Valid List<LandingSettings.Highlight> highlights,
	@Size(max = 12) @Valid List<LandingSettings.Photo> gallery
) {

	public LandingSettingsRequest {
		headline = LandingSettings.clean(headline);
		subtitle = LandingSettings.clean(subtitle);
		buttonLabel = LandingSettings.clean(buttonLabel);
		heroPhoto = LandingSettings.clean(heroPhoto);
		aboutText = LandingSettings.clean(aboutText);
		color = LandingSettings.clean(color);
		sections = LandingSettings.complete(sections);
		stats = LandingSettings.present(stats);
		highlights = LandingSettings.present(highlights);
		gallery = LandingSettings.present(gallery);
	}

	public LandingSettings toSettings() {
		return new LandingSettings(published, headline, subtitle, buttonLabel, heroPhoto, aboutText, color, theme, font, showPrices, sections, stats, highlights, gallery);
	}
}
