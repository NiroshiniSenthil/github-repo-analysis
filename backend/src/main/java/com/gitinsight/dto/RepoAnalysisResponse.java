package com.gitinsight.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RepoAnalysisResponse {
    private Long id;
    private String repoUrl;
    private String repoName;
    private String repoOwner;
    private String description;
    private String primaryLanguage;
    private String licenseName;
    private Integer starsCount;
    private Integer forksCount;
    private Integer watchersCount;
    private LocalDateTime createdDate;
    private LocalDateTime lastUpdatedDate;

    private Integer structureScore;
    private Integer documentationScore;
    private String repositoryStatus;

    private List<String> foundFiles;
    private List<String> missingFiles;
    private List<String> foundReadmeSections;
    private List<String> missingReadmeSections;

    private LocalDateTime lastCommitDate;
    private List<String> recommendations;
    private LocalDateTime analyzedAt;
}
