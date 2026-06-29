package com.gitinsight.controller;

import com.gitinsight.dto.RepoAnalysisRequest;
import com.gitinsight.dto.RepoAnalysisResponse;
import com.gitinsight.entity.User;
import com.gitinsight.exception.ResourceNotFoundException;
import com.gitinsight.repository.UserRepository;
import com.gitinsight.service.AnalysisService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AnalysisController {

    @Autowired
    private AnalysisService analysisService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/repo/analyze")
    public ResponseEntity<RepoAnalysisResponse> analyzeRepository(
            @Valid @RequestBody RepoAnalysisRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        RepoAnalysisResponse response = analysisService.analyzeAndSave(request.getRepoUrl(), userDetails.getUsername());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<RepoAnalysisResponse>> getHistory(
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<RepoAnalysisResponse> history = analysisService.getUserHistory(user.getId(), search);
        return ResponseEntity.ok(history);
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteHistoryItem(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        analysisService.deleteAnalysis(id, userDetails.getUsername());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Analysis history record deleted successfully");
        return ResponseEntity.ok(response);
    }
}
