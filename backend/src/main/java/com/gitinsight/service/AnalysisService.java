package com.gitinsight.service;

import com.gitinsight.dto.RepoAnalysisResponse;
import com.gitinsight.entity.AnalysisHistory;
import com.gitinsight.entity.User;
import com.gitinsight.exception.BadRequestException;
import com.gitinsight.exception.ResourceNotFoundException;
import com.gitinsight.repository.AnalysisHistoryRepository;
import com.gitinsight.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@Slf4j
public class AnalysisService {

    @Autowired
    private GitHubService gitHubService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AnalysisHistoryRepository analysisHistoryRepository;

    @Transactional
    public RepoAnalysisResponse analyzeAndSave(String repoUrl, String userEmail) {
        log.info("Starting analysis for repository: {} by user: {}", repoUrl, userEmail);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // Parse URL
        String cleanUrl = repoUrl.trim().replaceAll("/+$", "");
        Pattern urlPattern = Pattern.compile("https://github\\.com/([^/]+)/([^/]+)");
        Matcher matcher = urlPattern.matcher(cleanUrl);
        if (!matcher.matches()) {
            throw new BadRequestException("Invalid GitHub URL format. Example: https://github.com/owner/repo");
        }

        String owner = matcher.group(1);
        String repoName = matcher.group(2);

        // 1. Get repository general details
        Map<String, Object> details = gitHubService.getRepositoryDetails(owner, repoName);
        if (details == null) {
            throw new BadRequestException("Could not retrieve repository details from GitHub API");
        }

        String description = (String) details.get("description");
        
        // Fetch all languages used in the repository
        Map<String, Object> languagesMap = gitHubService.getRepositoryLanguages(owner, repoName);
        String primaryLanguage = null;
        if (languagesMap != null && !languagesMap.isEmpty()) {
            primaryLanguage = String.join(", ", languagesMap.keySet());
        } else {
            primaryLanguage = (String) details.get("language");
        }
        
        String licenseName = null;
        if (details.containsKey("license") && details.get("license") instanceof Map) {
            Map<?, ?> licenseMap = (Map<?, ?>) details.get("license");
            licenseName = (String) licenseMap.get("name");
        }

        Integer starsCount = (Integer) details.get("stargazers_count");
        Integer forksCount = (Integer) details.get("forks_count");
        Integer watchersCount = (Integer) details.get("watchers_count");
        
        LocalDateTime createdDate = parseIsoDate((String) details.get("created_at"));
        LocalDateTime lastUpdatedDate = parseIsoDate((String) details.get("updated_at"));

        // 2. Get Repository Root Contents
        List<Map<String, Object>> rootContents = gitHubService.getRepositoryContents(owner, repoName, "");
        Set<String> rootFileNames = rootContents.stream()
                .map(item -> (String) item.get("name"))
                .collect(Collectors.toSet());

        // 3. Structure Scoring
        boolean hasReadme = rootFileNames.contains("README.md") || rootFileNames.contains("readme.md") || rootFileNames.stream().anyMatch(f -> f.equalsIgnoreCase("readme.md"));
        boolean hasLicense = rootFileNames.stream().anyMatch(f -> f.toLowerCase().startsWith("license"));
        boolean hasGitignore = rootFileNames.contains(".gitignore");
        
        boolean isJava = rootFileNames.contains("pom.xml");
        boolean isReact = rootFileNames.contains("package.json") && !isJava; // Dominates React if no pom.xml

        List<String> foundFiles = new ArrayList<>();
        List<String> missingFiles = new ArrayList<>();
        int structureScore = 0;

        // Base checks (30 points total)
        if (hasReadme) {
            structureScore += 10;
            foundFiles.add("README.md");
        } else {
            missingFiles.add("README.md");
        }

        if (hasLicense) {
            structureScore += 10;
            foundFiles.add("LICENSE");
        } else {
            missingFiles.add("LICENSE");
        }

        if (hasGitignore) {
            structureScore += 10;
            foundFiles.add(".gitignore");
        } else {
            missingFiles.add(".gitignore");
        }

        if (isJava) {
            structureScore += 30; // pom.xml present
            foundFiles.add("pom.xml");

            // Check src folder
            boolean hasSrc = rootFileNames.contains("src");
            if (hasSrc) {
                structureScore += 25;
                foundFiles.add("src");
                
                // Check properties or yml inside src/main/resources
                List<Map<String, Object>> resourcesContents = gitHubService.getRepositoryContents(owner, repoName, "src/main/resources");
                boolean hasConfig = resourcesContents.stream()
                        .map(item -> (String) item.get("name"))
                        .anyMatch(name -> name.startsWith("application.properties") || name.startsWith("application.yml") || name.startsWith("application.yaml"));

                if (hasConfig) {
                    structureScore += 15;
                    foundFiles.add("application.properties/yml");
                } else {
                    missingFiles.add("application.properties/yml");
                }
            } else {
                missingFiles.add("src");
                missingFiles.add("application.properties/yml");
            }
        } else if (isReact) {
            structureScore += 20; // package.json present
            foundFiles.add("package.json");

            // Check src
            boolean hasSrc = rootFileNames.contains("src");
            if (hasSrc) {
                structureScore += 30;
                foundFiles.add("src");
            } else {
                missingFiles.add("src");
            }

            // Check public
            boolean hasPublic = rootFileNames.contains("public");
            if (hasPublic) {
                structureScore += 20;
                foundFiles.add("public");
            } else {
                missingFiles.add("public");
            }
        } else {
            // Generic project scoring (adjust to 100 points scale)
            // Remaining 70 points are distributed between README, LICENSE, and .gitignore
            structureScore = 0;
            foundFiles.clear();
            missingFiles.clear();

            if (hasReadme) {
                structureScore += 30;
                foundFiles.add("README.md");
            } else {
                missingFiles.add("README.md");
            }

            if (hasLicense) {
                structureScore += 30;
                foundFiles.add("LICENSE");
            } else {
                missingFiles.add("LICENSE");
            }

            if (hasGitignore) {
                structureScore += 40;
                foundFiles.add(".gitignore");
            } else {
                missingFiles.add(".gitignore");
            }
        }

        // 4. Documentation Analysis
        List<String> foundReadmeSections = new ArrayList<>();
        List<String> missingReadmeSections = new ArrayList<>();
        int documentationScore = 0;

        Map<String, Object> readmeDetails = gitHubService.getReadmeDetails(owner, repoName);
        if (readmeDetails != null && readmeDetails.containsKey("content")) {
            String base64Content = (String) readmeDetails.get("content");
            String readmeText = decodeBase64(base64Content);
            
            // Analyze sections
            boolean hasDescription = false;
            boolean hasInstallation = false;
            boolean hasUsage = false;
            boolean hasApi = false;
            boolean hasScreenshots = false;

            // Description check: if readme contains text other than title or a description header
            if (readmeText.length() > 100) {
                hasDescription = true;
            } else if (readmeText.toLowerCase().contains("description") || readmeText.toLowerCase().contains("about") || readmeText.toLowerCase().contains("overview")) {
                hasDescription = true;
            }

            // Installation instructions
            if (readmeText.toLowerCase().contains("install") || readmeText.toLowerCase().contains("setup") || readmeText.toLowerCase().contains("getting started")) {
                hasInstallation = true;
            }

            // Usage guide
            if (readmeText.toLowerCase().contains("usage") || readmeText.toLowerCase().contains("how to use") || readmeText.toLowerCase().contains("running") || readmeText.toLowerCase().contains("run")) {
                hasUsage = true;
            }

            // API documentation
            if (readmeText.toLowerCase().contains("api") || readmeText.toLowerCase().contains("endpoint") || readmeText.toLowerCase().contains("routes") || readmeText.toLowerCase().contains("controller")) {
                hasApi = true;
            }

            // Screenshots section or links
            Pattern imagePattern = Pattern.compile("!\\[.*?\\]\\(.*?\\)|<img\\s+[^>]*src");
            Matcher imgMatcher = imagePattern.matcher(readmeText);
            if (imgMatcher.find() || readmeText.toLowerCase().contains("screenshot") || readmeText.toLowerCase().contains("screenshots") || readmeText.toLowerCase().contains("demo")) {
                hasScreenshots = true;
            }

            // Grade sections (20 pts each)
            if (hasDescription) {
                documentationScore += 20;
                foundReadmeSections.add("Project Description");
            } else {
                missingReadmeSections.add("Project Description");
            }

            if (hasInstallation) {
                documentationScore += 20;
                foundReadmeSections.add("Installation Instructions");
            } else {
                missingReadmeSections.add("Installation Instructions");
            }

            if (hasUsage) {
                documentationScore += 20;
                foundReadmeSections.add("Usage Guide");
            } else {
                missingReadmeSections.add("Usage Guide");
            }

            if (hasApi) {
                documentationScore += 20;
                foundReadmeSections.add("API Documentation");
            } else {
                missingReadmeSections.add("API Documentation");
            }

            if (hasScreenshots) {
                documentationScore += 20;
                foundReadmeSections.add("Screenshots Section");
            } else {
                missingReadmeSections.add("Screenshots Section");
            }

        } else {
            // README completely missing
            missingReadmeSections.addAll(Arrays.asList("Project Description", "Installation Instructions", "Usage Guide", "API Documentation", "Screenshots Section"));
        }

        // 5. Activity Analysis
        LocalDateTime lastCommitDate = null;
        String repositoryStatus = "Inactive";

        List<Map<String, Object>> commits = gitHubService.getLatestCommits(owner, repoName);
        if (commits != null && !commits.isEmpty()) {
            Map<String, Object> latestCommit = commits.get(0);
            if (latestCommit.containsKey("commit") && latestCommit.get("commit") instanceof Map) {
                Map<?, ?> commitDetails = (Map<?, ?>) latestCommit.get("commit");
                if (commitDetails.containsKey("committer") && commitDetails.get("committer") instanceof Map) {
                    Map<?, ?> committerMap = (Map<?, ?>) commitDetails.get("committer");
                    String dateStr = (String) committerMap.get("date");
                    lastCommitDate = parseIsoDate(dateStr);

                    long daysSinceLastCommit = ChronoUnit.DAYS.between(lastCommitDate, LocalDateTime.now());
                    if (daysSinceLastCommit < 30) {
                        repositoryStatus = "Active";
                    } else if (daysSinceLastCommit <= 180) {
                        repositoryStatus = "Moderate";
                    } else {
                        repositoryStatus = "Inactive";
                    }
                }
            }
        }

        // 6. Generate Recommendations
        List<String> recommendations = new ArrayList<>();

        if (!hasReadme) {
            recommendations.add("Add a README.md file in the root directory to document the project overview.");
        }
        if (!hasLicense) {
            recommendations.add("Add a LICENSE file to define open-source licensing terms for developers.");
        }
        if (!hasGitignore) {
            recommendations.add("Add a .gitignore file to exclude compile artifacts, dependencies (like node_modules), and credentials.");
        }

        if (isJava) {
            if (!foundFiles.contains("src")) {
                recommendations.add("Create a 'src' folder containing standard Java files.");
            }
            if (!foundFiles.contains("application.properties/yml")) {
                recommendations.add("Create application.properties or application.yml inside src/main/resources to configure Spring Boot.");
            }
        } else if (isReact) {
            if (!foundFiles.contains("src")) {
                recommendations.add("Create a 'src' directory containing React components.");
            }
            if (!foundFiles.contains("public")) {
                recommendations.add("Create a 'public' directory containing static index.html and assets.");
            }
        }

        if (hasReadme) {
            if (documentationScore < 70) {
                recommendations.add("Improve repository documentation by expanding readme sections.");
            }
            if (!foundReadmeSections.contains("Installation Instructions")) {
                recommendations.add("Add installation instructions or prerequisites setup guide in README.md.");
            }
            if (!foundReadmeSections.contains("Usage Guide")) {
                recommendations.add("Add a usage guide detailing how to run the project or interface commands.");
            }
            if (!foundReadmeSections.contains("API Documentation")) {
                recommendations.add("Include API documentation detailing key endpoints, payloads, or library functions.");
            }
            if (!foundReadmeSections.contains("Screenshots Section")) {
                recommendations.add("Add screenshots or a GIF demonstration to README.md to make the project visually appealing.");
            }
        }

        if ("Inactive".equals(repositoryStatus)) {
            recommendations.add("The repository is inactive (no commits in >180 days). Consider updating dependencies or archiving it if complete.");
        }

        if (structureScore < 80) {
            recommendations.add("Refactor your repository structure to follow standard Java/Spring Boot or React directory layouts.");
        }

        // Build and save entity
        AnalysisHistory history = AnalysisHistory.builder()
                .user(user)
                .repoUrl(cleanUrl)
                .repoName(repoName)
                .repoOwner(owner)
                .description(description)
                .primaryLanguage(primaryLanguage)
                .licenseName(licenseName)
                .starsCount(starsCount)
                .forksCount(forksCount)
                .watchersCount(watchersCount)
                .createdDate(createdDate)
                .lastUpdatedDate(lastUpdatedDate)
                .structureScore(structureScore)
                .documentationScore(documentationScore)
                .repositoryStatus(repositoryStatus)
                .foundFiles(String.join(",", foundFiles))
                .missingFiles(String.join(",", missingFiles))
                .foundReadmeSections(String.join(",", foundReadmeSections))
                .missingReadmeSections(String.join(",", missingReadmeSections))
                .lastCommitDate(lastCommitDate)
                .recommendations(String.join("\n", recommendations))
                .build();

        history = analysisHistoryRepository.save(history);
        log.info("Analysis successfully saved with ID: {}", history.getId());
        
        return mapToResponse(history);
    }

    @Transactional(readOnly = true)
    public List<RepoAnalysisResponse> getUserHistory(Long userId, String searchQuery) {
        List<AnalysisHistory> histories = analysisHistoryRepository.findByUserIdOrderByAnalyzedAtDesc(userId);
        if (searchQuery != null && !searchQuery.trim().isEmpty()) {
            String query = searchQuery.trim().toLowerCase();
            histories = histories.stream()
                    .filter(h -> (h.getRepoName() != null && h.getRepoName().toLowerCase().contains(query)) ||
                                 (h.getRepoOwner() != null && h.getRepoOwner().toLowerCase().contains(query)))
                    .collect(Collectors.toList());
        }
        return histories.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteAnalysis(Long id, String userEmail) {
        AnalysisHistory history = analysisHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Analysis record not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!history.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ROLE_ADMIN")) {
            throw new BadRequestException("You are not authorized to delete this analysis record");
        }

        analysisHistoryRepository.delete(history);
    }

    public RepoAnalysisResponse mapToResponse(AnalysisHistory history) {
        return RepoAnalysisResponse.builder()
                .id(history.getId())
                .repoUrl(history.getRepoUrl())
                .repoName(history.getRepoName())
                .repoOwner(history.getRepoOwner())
                .description(history.getDescription())
                .primaryLanguage(history.getPrimaryLanguage())
                .licenseName(history.getLicenseName())
                .starsCount(history.getStarsCount())
                .forksCount(history.getForksCount())
                .watchersCount(history.getWatchersCount())
                .createdDate(history.getCreatedDate())
                .lastUpdatedDate(history.getLastUpdatedDate())
                .structureScore(history.getStructureScore())
                .documentationScore(history.getDocumentationScore())
                .repositoryStatus(history.getRepositoryStatus())
                .foundFiles(parseCommaSeparated(history.getFoundFiles()))
                .missingFiles(parseCommaSeparated(history.getMissingFiles()))
                .foundReadmeSections(parseCommaSeparated(history.getFoundReadmeSections()))
                .missingReadmeSections(parseCommaSeparated(history.getMissingReadmeSections()))
                .lastCommitDate(history.getLastCommitDate())
                .recommendations(history.getRecommendations() != null && !history.getRecommendations().isEmpty() 
                        ? Arrays.asList(history.getRecommendations().split("\n")) 
                        : Collections.emptyList())
                .analyzedAt(history.getAnalyzedAt())
                .build();
    }

    private List<String> parseCommaSeparated(String csv) {
        if (csv == null || csv.trim().isEmpty()) {
            return Collections.emptyList();
        }
        return Arrays.asList(csv.split(","));
    }

    private LocalDateTime parseIsoDate(String isoStr) {
        if (isoStr == null) return null;
        try {
            return LocalDateTime.ofInstant(Instant.parse(isoStr), ZoneId.systemDefault());
        } catch (Exception e) {
            try {
                return LocalDateTime.parse(isoStr, DateTimeFormatter.ISO_DATE_TIME);
            } catch (Exception ex) {
                log.warn("Failed to parse date: {}", isoStr);
                return null;
            }
        }
    }

    private String decodeBase64(String base64) {
        try {
            byte[] decodedBytes = Base64.getMimeDecoder().decode(base64.replaceAll("\\s", ""));
            return new String(decodedBytes);
        } catch (Exception e) {
            log.warn("Failed to decode base64 README content, trying fallback. Error: {}", e.getMessage());
            try {
                return new String(Base64.getDecoder().decode(base64.replaceAll("\\s", "")));
            } catch (Exception ex) {
                return "";
            }
        }
    }
}
