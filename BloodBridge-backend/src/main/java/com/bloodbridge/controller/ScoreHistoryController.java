package com.bloodbridge.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbridge.dto.ScoreHistoryResponse;
import com.bloodbridge.service.ScoreHistoryService;

@RestController
@RequestMapping("/api/score-history")
public class ScoreHistoryController {

	private final ScoreHistoryService scoreHistoryService;

	public ScoreHistoryController(ScoreHistoryService scoreHistoryService) {

		this.scoreHistoryService = scoreHistoryService;
	}

	@GetMapping
	public List<ScoreHistoryResponse> getMyScoreHistory(@AuthenticationPrincipal Jwt jwt) {

		return scoreHistoryService.getMyScoreHistory(jwt.getSubject());
	}
}
