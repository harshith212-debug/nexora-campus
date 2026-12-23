package com.edusphere.controller;

import com.edusphere.service.AiAssistantService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiAssistantService aiService;

    public record AiRequest(String mode, String prompt, String context) {}

    public AiController(AiAssistantService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/assist")
    public AiAssistantService.AiResponse assist(@RequestBody AiRequest request) {
        return aiService.assist(request.mode(), request.prompt(), request.context());
    }
}
