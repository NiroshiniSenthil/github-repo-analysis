package com.gitinsight.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminStatsResponse {
    private long totalUsers;
    private long totalAnalyses;
    private Double avgStructureScore;
    private Double avgDocumentationScore;
    private Map<String, Long> languageStats;
    private Map<String, Long> statusStats;
}
