package br.com.academia.backend.dto;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;

import br.com.academia.backend.storage.PhotoStorage;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record LandingSettings(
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
	@Valid List<Section> sections,
	@Size(max = 4) @Valid List<Stat> stats,
	@Size(max = 6) @Valid List<Highlight> highlights,
	@Size(max = 12) @Valid List<Photo> gallery
) {

	public static final String ABOUT = "about";

	public static final String STATS = "stats";

	public static final String HIGHLIGHTS = "highlights";

	public static final String GALLERY = "gallery";

	public static final String PLANS = "plans";

	public static final String CONTACT = "contact";

	private static final List<String> SECTIONS = List.of(ABOUT, STATS, HIGHLIGHTS, GALLERY, PLANS, CONTACT);

	public record Section(
		@NotNull @Pattern(regexp = "about|stats|highlights|gallery|plans|contact") String id,
		Boolean visible,
		@Size(max = 80) String title,
		@Size(max = 200) String subtitle
	) {
		public Section {
			visible = !Boolean.FALSE.equals(visible);
			title = clean(title);
			subtitle = clean(subtitle);
		}
	}

	public record Stat(@NotBlank @Size(max = 20) String value, @NotBlank @Size(max = 60) String label) {
	}

	public record Highlight(@NotBlank @Size(max = 80) String title, @Size(max = 300) String text) {
		public Highlight {
			text = clean(text);
		}
	}

	public record Photo(@NotNull @Pattern(regexp = PhotoStorage.NAME) String name, @Size(max = 120) String caption) {
		public Photo {
			caption = clean(caption);
		}
	}

	public LandingSettings {
		published = Boolean.TRUE.equals(published);
		headline = clean(headline);
		subtitle = clean(subtitle);
		buttonLabel = clean(buttonLabel);
		heroPhoto = clean(heroPhoto);
		aboutText = clean(aboutText);
		color = clean(color);
		theme = theme == null ? "system" : theme;
		font = font == null ? "geist" : font;
		showPrices = !Boolean.FALSE.equals(showPrices);
		sections = complete(sections);
		stats = present(stats);
		highlights = present(highlights);
		gallery = present(gallery);
	}

	public static LandingSettings defaults() {
		return new LandingSettings(null, null, null, null, null, null, null, null, null, null, null, null, null, null);
	}

	public boolean shows(String section) {
		return sections.stream().anyMatch(item -> section.equals(item.id()) && item.visible());
	}

	public List<String> photoNames() {
		return Stream.concat(Stream.ofNullable(heroPhoto), gallery.stream().map(Photo::name)).distinct().toList();
	}

	public LandingSettings withoutHidden() {
		return new LandingSettings(published, headline, subtitle, buttonLabel, heroPhoto,
				shows(ABOUT) ? aboutText : null,
				color, theme, font, showPrices, sections,
				shows(STATS) ? stats : List.of(),
				shows(HIGHLIGHTS) ? highlights : List.of(),
				shows(GALLERY) ? gallery : List.of());
	}

	private static List<Section> complete(List<Section> sections) {
		Map<String, Section> ordered = new LinkedHashMap<>();
		present(sections).forEach(section -> ordered.putIfAbsent(section.id(), section));
		SECTIONS.forEach(id -> ordered.putIfAbsent(id, new Section(id, true, null, null)));

		return List.copyOf(ordered.values());
	}

	private static <T> List<T> present(List<T> items) {
		return items == null ? List.of() : items.stream().filter(Objects::nonNull).toList();
	}

	private static String clean(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}
}
