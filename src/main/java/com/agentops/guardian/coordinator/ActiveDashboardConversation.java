package com.agentops.guardian.coordinator;

import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class ActiveDashboardConversation {

    private final AtomicReference<String> conversationId = new AtomicReference<>();

    public String getConversationId() {
        return conversationId.get();
    }

    public void setConversationId(String conversationId) {
        if (conversationId == null) {
            this.conversationId.set(null);
            return;
        }

        try {
            UUID parsedId = UUID.fromString(conversationId);
            if (!parsedId.toString().equalsIgnoreCase(conversationId)) {
                throw new IllegalArgumentException();
            }
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("A valid conversation ID is required.");
        }

        this.conversationId.set(conversationId);
    }
}
