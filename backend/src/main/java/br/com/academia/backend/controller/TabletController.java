package br.com.academia.backend.controller;

import java.util.List;

import br.com.academia.backend.dto.requests.TabletRequest;
import br.com.academia.backend.dto.resources.ActivatedTabletResponse;
import br.com.academia.backend.dto.resources.TabletResponse;
import br.com.academia.backend.service.tablet.TabletService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/configurations/tablets")
public class TabletController {

	private final TabletService tabletService;

	public TabletController(TabletService tabletService) {
		this.tabletService = tabletService;
	}

	@GetMapping
	public List<TabletResponse> index() {
		return tabletService.index();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ActivatedTabletResponse activate(@Valid @RequestBody TabletRequest request) {
		return tabletService.activate(request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		tabletService.delete(id);
	}
}
