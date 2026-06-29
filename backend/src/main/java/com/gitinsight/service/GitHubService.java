package com.gitinsight.service;

import com.gitinsight.exception.BadRequestException;
import com.gitinsight.exception.ResourceNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.*;

@Service
@Slf4j
public class GitHubService {

    private final WebClient webClient;

    public GitHubService() {
        String token = System.getenv("GITHUB_TOKEN");
        WebClient.Builder builder = WebClient.builder()
                .baseUrl("https://api.github.com")
                .defaultHeader("Accept", "application/vnd.github+json")
                .defaultHeader("User-Agent", "GitInsight-App");

        if (token != null && !token.trim().isEmpty()) {
            builder.defaultHeader("Authorization", "Bearer " + token);
            log.info("Initialized GitHubService with authorization token.");
        } else {
            log.warn("Initialized GitHubService without authorization token (subject to 60 req/hour limit).");
        }

        this.webClient = builder.build();
    }

    public Map<String, Object> getRepositoryDetails(String owner, String repo) {
        log.debug("Fetching details for repository: {}/{}", owner, repo);
        return webClient.get()
                .uri("/repos/{owner}/{repo}", owner, repo)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, response -> {
                    if (response.statusCode().value() == 404) {
                        return Mono.error(new ResourceNotFoundException("GitHub Repository not found: " + owner + "/" + repo));
                    }
                    return Mono.error(new BadRequestException("Failed to access GitHub repository (Client Error)"));
                })
                .onStatus(HttpStatusCode::is5xxServerError, response -> 
                    Mono.error(new BadRequestException("GitHub server error, please try again later"))
                )
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();
    }

    public List<Map<String, Object>> getRepositoryContents(String owner, String repo, String path) {
        log.debug("Fetching contents for path: {} in repository: {}/{}", path, owner, repo);
        String uri = "/repos/" + owner + "/" + repo + "/contents" + (path.isEmpty() ? "" : "/" + path);
        try {
            return webClient.get()
                    .uri(uri)
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, response -> Mono.empty())
                    .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
                    .block();
        } catch (Exception e) {
            log.warn("Failed to get contents at path: {}. Error: {}", path, e.getMessage());
            return Collections.emptyList();
        }
    }

    public Map<String, Object> getReadmeDetails(String owner, String repo) {
        log.debug("Fetching README details for repository: {}/{}", owner, repo);
        try {
            return webClient.get()
                    .uri("/repos/{owner}/{repo}/readme", owner, repo)
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, response -> Mono.empty())
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();
        } catch (Exception e) {
            log.warn("Failed to get README. Error: {}", e.getMessage());
            return null;
        }
    }

    public List<Map<String, Object>> getLatestCommits(String owner, String repo) {
        log.debug("Fetching commits for repository: {}/{}", owner, repo);
        try {
            return webClient.get()
                    .uri("/repos/{owner}/{repo}/commits?per_page=1", owner, repo)
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, response -> Mono.empty())
                    .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
                    .block();
        } catch (Exception e) {
            log.warn("Failed to get commits. Error: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    public Map<String, Object> getRepositoryLanguages(String owner, String repo) {
        log.debug("Fetching languages for repository: {}/{}", owner, repo);
        try {
            return webClient.get()
                    .uri("/repos/{owner}/{repo}/languages", owner, repo)
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, response -> Mono.empty())
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();
        } catch (Exception e) {
            log.warn("Failed to get languages. Error: {}", e.getMessage(), e);
            return Collections.emptyMap();
        }
    }
}
