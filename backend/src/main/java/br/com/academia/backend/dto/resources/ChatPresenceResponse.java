package br.com.academia.backend.dto.resources;

import java.util.List;

public record ChatPresenceResponse(boolean staff, List<Long> students) {
}
