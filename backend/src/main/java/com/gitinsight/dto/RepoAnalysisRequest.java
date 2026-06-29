package com.gitinsight.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RepoAnalysisRequest {

    @NotBlank(message = "Repository URL is required")
    @Pattern(
        regexp = "^https:\\/\\/github\\.com\\/[a-zA-Z0-9_.-]+\\/[a-zA-Z0-9_.-]+(\\/?)$",
        message = "Must be a valid GitHub repository URL, e.g. https://github.com/owner/repo"
    )
    private String repoUrl;
}
