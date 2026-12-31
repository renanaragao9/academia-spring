package br.com.academia.backend.service.landing;

import java.util.Map;

import br.com.academia.backend.dto.LandingSettings;
import br.com.academia.backend.entity.Configuration;

import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Component
public class LandingSettingsMapper {

	private final JsonMapper jsonMapper;

	public LandingSettingsMapper(JsonMapper jsonMapper) {
		this.jsonMapper = jsonMapper;
	}

	public LandingSettings read(Configuration configuration) {
		return configuration.getLandingConfig() == null
				? LandingSettings.defaults()
				: jsonMapper.convertValue(configuration.getLandingConfig(), LandingSettings.class);
	}

	public Map<String, Object> write(LandingSettings settings) {
		return jsonMapper.convertValue(settings, new TypeReference<>() {
		});
	}
}
