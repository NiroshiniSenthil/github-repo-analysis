package com.gitinsight.controller;

import com.gitinsight.dto.AdminStatsResponse;
import com.gitinsight.dto.RepoAnalysisResponse;
import com.gitinsight.dto.UserResponse;
import com.gitinsight.entity.AnalysisHistory;
import com.gitinsight.entity.User;
import com.gitinsight.exception.BadRequestException;
import com.gitinsight.exception.ResourceNotFoundException;
import com.gitinsight.repository.AnalysisHistoryRepository;
import com.gitinsight.repository.UserRepository;
import com.gitinsight.service.AnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AnalysisHistoryRepository analysisHistoryRepository;

    @Autowired
    private AnalysisService analysisService;

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getPlatformStats() {
        long totalUsers = userRepository.count();
        List<AnalysisHistory> allAnalyses = analysisHistoryRepository.findAll();
        long totalAnalyses = allAnalyses.size();
        
        double avgStructure = allAnalyses.stream()
                .mapToInt(AnalysisHistory::getStructureScore)
                .average()
                .orElse(0.0);
                
        double avgDoc = allAnalyses.stream()
                .mapToInt(AnalysisHistory::getDocumentationScore)
                .average()
                .orElse(0.0);

        // Safe double formatting
        avgStructure = Math.round(avgStructure * 10.0) / 10.0;
        avgDoc = Math.round(avgDoc * 10.0) / 10.0;

        // Process Language Stats
        Map<String, Long> rawLanguages = allAnalyses.stream()
                .filter(a -> a.getPrimaryLanguage() != null)
                .collect(Collectors.groupingBy(AnalysisHistory::getPrimaryLanguage, Collectors.counting()));
                
        Map<String, Long> languageStats = rawLanguages.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (e1, e2) -> e1,
                        LinkedHashMap::new
                ));

        // Process Status Stats
        Map<String, Long> statusStats = allAnalyses.stream()
                .filter(a -> a.getRepositoryStatus() != null)
                .collect(Collectors.groupingBy(AnalysisHistory::getRepositoryStatus, Collectors.counting()));

        AdminStatsResponse response = AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalAnalyses(totalAnalyses)
                .avgStructureScore(avgStructure)
                .avgDocumentationScore(avgDoc)
                .languageStats(languageStats)
                .statusStats(statusStats)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<UserResponse> response = users.stream().map(user -> {
            List<AnalysisHistory> userHistory = analysisHistoryRepository.findByUserIdOrderByAnalyzedAtDesc(user.getId());
            return UserResponse.builder()
                    .id(user.getId())
                    .fullName(user.getFullName())
                    .email(user.getEmail())
                    .role(user.getRole().name())
                    .createdAt(user.getCreatedAt())
                    .totalAnalyses(userHistory.size())
                    .build();
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        User admin = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (admin.getId().equals(id)) {
            throw new BadRequestException("You cannot delete your own admin account");
        }

        User userToDelete = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        userRepository.delete(userToDelete);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "User and all associated analysis records deleted successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<RepoAnalysisResponse>> getGlobalHistory(
            @RequestParam(required = false) String search) {
        List<AnalysisHistory> histories;
        if (search != null && !search.trim().isEmpty()) {
            String query = search.trim();
            histories = analysisHistoryRepository.findByRepoNameContainingIgnoreCaseOrUserEmailContainingIgnoreCaseOrRepoOwnerContainingIgnoreCaseOrderByAnalyzedAtDesc(query, query, query);
        } else {
            histories = analysisHistoryRepository.findAllByOrderByAnalyzedAtDesc();
        }

        List<RepoAnalysisResponse> response = histories.stream()
                .map(analysisService::mapToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteGlobalHistoryItem(@PathVariable Long id) {
        AnalysisHistory history = analysisHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Analysis history record not found"));

        analysisHistoryRepository.delete(history);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Analysis history record deleted successfully by Admin");
        return ResponseEntity.ok(response);
    }
}
