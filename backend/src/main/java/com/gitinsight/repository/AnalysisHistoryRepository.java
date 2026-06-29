package com.gitinsight.repository;

import com.gitinsight.entity.AnalysisHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnalysisHistoryRepository extends JpaRepository<AnalysisHistory, Long> {

    List<AnalysisHistory> findByUserIdOrderByAnalyzedAtDesc(Long userId);

    List<AnalysisHistory> findByUserIdAndRepoNameContainingIgnoreCaseOrderByAnalyzedAtDesc(Long userId, String repoName);

    List<AnalysisHistory> findAllByOrderByAnalyzedAtDesc();

    List<AnalysisHistory> findByRepoNameContainingIgnoreCaseOrUserEmailContainingIgnoreCaseOrRepoOwnerContainingIgnoreCaseOrderByAnalyzedAtDesc(
            String repoName, String userEmail, String repoOwner
    );
}
