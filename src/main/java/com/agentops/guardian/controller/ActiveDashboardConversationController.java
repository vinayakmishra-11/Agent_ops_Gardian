package com.agentops.guardian.controller;

import com.agentops.guardian.coordinator.ActiveDashboardConversation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard/active-conversation")
public class ActiveDashboardConversationController {

    private final ActiveDashboardConversation activeConversation;

    public ActiveDashboardConversationController(ActiveDashboardConversation activeConversation) {
        this.activeConversation = activeConversation;
    }

    @GetMapping
    public ActiveConversationResponse getActiveConversation() {
        return new ActiveConversationResponse(activeConversation.getConversationId());
    }

    @PutMapping
    public ActiveConversationResponse setActiveConversation(
            @RequestBody ActiveConversationRequest request
    ) {
        if (request == null) {
            throw new IllegalArgumentException("An active conversation request is required.");
        }
        activeConversation.setConversationId(request.conversationId());
        return getActiveConversation();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleInvalidConversation(IllegalArgumentException exception) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse(exception.getMessage()));
    }

    public record ActiveConversationRequest(String conversationId) {
    }

    public record ActiveConversationResponse(String conversationId) {
    }

    public record ErrorResponse(String error) {
    }
}
