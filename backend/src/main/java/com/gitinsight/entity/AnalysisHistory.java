package com.gitinsight.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "analysis_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "repo_url", nullable = false, length = 1024)
    private String repoUrl;

    @Column(name = "repo_name", nullable = false)
    private String repoName;

    @Column(name = "repo_owner", nullable = false)
    private String repoOwner;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "primary_language")
    private String primaryLanguage;

    @Column(name = "license_name")
    private String licenseName;

    @Column(name = "stars_count")
    private Integer starsCount;

    @Column(name = "forks_count")
    private Integer forksCount;

    @Column(name = "watchers_count")
    private Integer watchersCount;

    @Column(name = "created_date")
    private LocalDateTime createdDate;

    @Column(name = "last_updated_date")
    private LocalDateTime lastUpdatedDate;

    @Column(name = "structure_score", nullable = false)
    private Integer structureScore;

    @Column(name = "documentation_score", nullable = false)
    private Integer documentationScore;

    @Column(name = "repository_status", nullable = false)
    private String repositoryStatus;

    @Column(name = "found_files", columnDefinition = "TEXT")
    private String foundFiles; // Comma-separated list of found files

    @Column(name = "missing_files", columnDefinition = "TEXT")
    private String missingFiles; // Comma-separated list of missing files

    @Column(name = "found_readme_sections", columnDefinition = "TEXT")
    private String foundReadmeSections; // Comma-separated list of found sections

    @Column(name = "missing_readme_sections", columnDefinition = "TEXT")
    private String missingReadmeSections; // Comma-separated list of missing sections

    @Column(name = "last_commit_date")
    private LocalDateTime lastCommitDate;

    @Column(columnDefinition = "TEXT")
    private String recommendations; // Newline-separated recommendations

    @CreationTimestamp
    @Column(name = "analyzed_at", nullable = false, updatable = false)
    private LocalDateTime analyzedAt;
}
