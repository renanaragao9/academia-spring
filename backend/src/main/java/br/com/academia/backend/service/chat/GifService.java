package br.com.academia.backend.service.chat;

import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import br.com.academia.backend.dto.resources.ChatGifResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class GifService {

	private static final Logger LOG = LoggerFactory.getLogger(GifService.class);

	private static final Duration TIMEOUT = Duration.ofSeconds(8);

	private static final Duration CACHE = Duration.ofMinutes(10);

	private static final int MAX_CACHED = 200;

	private static final int MAX_QUERY = 50;

	private static final int LIMIT = 24;

	private final Map<String, Cached> cache = new ConcurrentHashMap<>();

	private final RestClient client;

	private final String key;

	public GifService(@Value("${app.giphy.key}") String key) {
		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(TIMEOUT);
		factory.setReadTimeout(TIMEOUT);
		this.client = RestClient.builder().requestFactory(factory).baseUrl("https://api.giphy.com/v1/gifs").build();
		this.key = key.strip();
	}

	public List<ChatGifResponse> search(String query) {
		if (key.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "A busca de GIFs ainda não foi configurada.");
		}

		String text = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);
		String term = text.length() > MAX_QUERY ? text.substring(0, MAX_QUERY) : text;
		Instant now = Instant.now();
		Cached cached = cache.get(term);
		if (cached != null && cached.expiresAt().isAfter(now)) {
			return cached.gifs();
		}

		List<ChatGifResponse> gifs = fetch(term);
		if (cache.size() >= MAX_CACHED) {
			cache.clear();
		}
		cache.put(term, new Cached(gifs, now.plus(CACHE)));

		return gifs;
	}

	static boolean isAllowed(String url) {
		try {
			URI uri = URI.create(url);
			String host = uri.getHost();

			return "https".equals(uri.getScheme()) && uri.getUserInfo() == null && host != null && (host.equals("giphy.com") || host.endsWith(".giphy.com"));
		}
		catch (IllegalArgumentException exception) {
			return false;
		}
	}

	private List<ChatGifResponse> fetch(String term) {
		try {
			Result result = client.get()
					.uri(builder -> {
						builder.path(term.isEmpty() ? "/trending" : "/search")
								.queryParam("api_key", key)
								.queryParam("limit", LIMIT)
								.queryParam("rating", "g");
						if (!term.isEmpty()) {
							builder.queryParam("lang", "pt").queryParam("q", "{term}");
						}

						return builder.build(Map.of("term", term));
					})
					.retrieve()
					.body(Result.class);

			return result == null || result.data() == null ? List.of() : result.data().stream()
					.filter(gif -> gif.images() != null && gif.images().get("fixed_width") != null && isAllowed(gif.images().get("fixed_width").url()))
					.map(gif -> {
						String url = gif.images().get("fixed_width").url();
						Image small = gif.images().get("fixed_width_small");

						return new ChatGifResponse(gif.id(), gif.title(), url, small == null || small.url() == null || !isAllowed(small.url()) ? url : small.url());
					})
					.toList();
		}
		catch (RestClientException exception) {
			LOG.warn("Falha ao buscar GIFs: {}", exception.getClass().getSimpleName());
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível buscar GIFs agora.");
		}
	}

	private record Cached(List<ChatGifResponse> gifs, Instant expiresAt) {
	}

	record Image(String url) {
	}

	record Gif(String id, String title, Map<String, Image> images) {
	}

	record Result(List<Gif> data) {
	}
}
