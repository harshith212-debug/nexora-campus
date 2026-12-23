package com.edusphere.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AiAssistantService {

    private final boolean enabled;
    private final String apiUrl;
    private final String apiKey;
    private final String model;
    private final RestTemplate restTemplate = new RestTemplate();

    public record AiResponse(String reply, String providerMode, boolean aiGenerated) {}

    public AiAssistantService(
            @Value("${edusphere.ai.enabled:true}") boolean enabled,
            @Value("${edusphere.ai.api-url:}") String apiUrl,
            @Value("${edusphere.ai.api-key:}") String apiKey,
            @Value("${edusphere.ai.model:gpt-4o-mini}") String model) {
        this.enabled = enabled;
        this.apiUrl = apiUrl;
        this.apiKey = apiKey;
        this.model = model;
    }

    public AiResponse assist(String mode, String prompt, String context) {
        if (!enabled) {
            return new AiResponse("AI assistant is disabled on this server.", "disabled", false);
        }

        if (apiUrl != null && !apiUrl.isBlank() && apiKey != null && !apiKey.isBlank()) {
            try {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.setBearerAuth(apiKey);

                String systemPrompt = "You are EduSphere's optional academic study assistant. Be concise, accurate, and educational. Mode: " + mode;
                Map<String, Object> body = Map.of(
                        "model", model,
                        "messages", List.of(
                                Map.of("role", "system", "content", systemPrompt),
                                Map.of("role", "user", "content", prompt + (context != null && !context.isBlank() ? "\n\nContext:\n" + context : ""))
                        ),
                        "temperature", 0.4
                );
                HttpEntity<Map<String, Object>> req = new HttpEntity<>(body, headers);
                ResponseEntity<Map> resp = restTemplate.postForEntity(apiUrl, req, Map.class);
                if (resp.getStatusCode().is2xxSuccessful() && resp.getBody() != null) {
                    List<?> choices = (List<?>) resp.getBody().get("choices");
                    if (choices != null && !choices.isEmpty()) {
                        Map<?, ?> first = (Map<?, ?>) choices.get(0);
                        Map<?, ?> msg = (Map<?, ?>) first.get("message");
                        if (msg != null && msg.get("content") != null) {
                            return new AiResponse(String.valueOf(msg.get("content")), "external-llm", true);
                        }
                    }
                }
            } catch (Exception e) {
                return new AiResponse(buildOfflineResponse(mode, prompt, context) + "\n\n[Note: External LLM request failed: " + e.getMessage() + "]", "offline-fallback", true);
            }
        }

        return new AiResponse(buildOfflineResponse(mode, prompt, context), "offline-structured", true);
    }

    private String buildOfflineResponse(String mode, String prompt, String context) {
        String cleanMode = mode == null ? "explain" : mode.toLowerCase();
        String topic = prompt == null || prompt.isBlank() ? "your topic" : prompt.trim();
        return switch (cleanMode) {
            case "debug" -> """
                    ### Debugging Checklist (AI-Assisted Draft)
                    1. **Check inputs & types**: Verify stdin format and edge cases (empty input, 0, negative values).
                    2. **Trace loop bounds**: Inspect `i < n` vs `i <= n` and array/list indexing.
                    3. **Compiler / Runtime hints**: Review the exact line number in stderr.
                    4. **Prompt analyzed**: %s
                    """.formatted(topic);
            case "summarize", "notes" -> """
                    ### Structured Study Notes (AI-Generated Draft — Editable)
                    **Topic**: %s

                    #### 1. Core Concepts
                    - Definition & intuition
                    - Key properties and invariants

                    #### 2. Key Formulas / Syntax
                    - Add primary equations or code snippets here

                    #### 3. Exam Tips & Common Pitfalls
                    - Review edge cases and time/space complexity
                    %s
                    """.formatted(topic, context != null && !context.isBlank() ? "\n#### Source Excerpt\n> " + context.substring(0, Math.min(280, context.length())) : "");
            case "quiz" -> """
                    ### Practice Questions (AI-Generated Draft)
                    1. **Conceptual**: Explain the core principle behind *%s* in your own words.
                    2. **Application**: Solve a worked example using *%s* and verify boundary conditions.
                    3. **Analysis**: Compare *%s* with an alternative approach in terms of trade-offs.
                    """.formatted(topic, topic, topic);
            case "mindmap" -> """
                    ### Suggested Mind Map Branches (AI-Generated Draft)
                    - **Root**: %s
                      - **Branch 1**: Fundamentals & Definitions
                      - **Branch 2**: Core Mechanisms / Theorems
                      - **Branch 3**: Practical Applications
                      - **Branch 4**: Practice Problems & Edge Cases
                    """.formatted(topic);
            default -> """
                    ### Study Explanation (Offline Structured Mode)
                    No external LLM API key is configured on the server (`AI_API_KEY` is unset), so EduSphere is using its built-in structured study guide.

                    **Topic**: %s
                    - **Break it down**: Start with the formal definition, then trace one concrete example step-by-step.
                    - **Connect it**: Link this concept to your existing notes or create a mind map node for it.
                    - **Test yourself**: Create 3 flashcards or a quick self-quiz to verify retention.
                    """.formatted(topic);
        };
    }
}
