package com.agentops.guardian.controller;

import com.agentops.guardian.coordinator.ActiveDashboardConversation;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ActiveDashboardConversationControllerTest {

    private final ActiveDashboardConversation state = new ActiveDashboardConversation();
    private final ActiveDashboardConversationController controller =
            new ActiveDashboardConversationController(state);

    @Test
    void updatesAndClearsActiveConversation() {
        String conversationId = "d77af7d0-6ea3-486b-af16-ba361918f399";

        assertEquals(
                conversationId,
                controller.setActiveConversation(
                        new ActiveDashboardConversationController.ActiveConversationRequest(conversationId)
                ).conversationId()
        );
        assertEquals(conversationId, controller.getActiveConversation().conversationId());

        assertNull(
                controller.setActiveConversation(
                        new ActiveDashboardConversationController.ActiveConversationRequest(null)
                ).conversationId()
        );
        assertNull(controller.getActiveConversation().conversationId());
    }

    @Test
    void rejectsMalformedConversationIds() {
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> controller.setActiveConversation(
                        new ActiveDashboardConversationController.ActiveConversationRequest("not-a-uuid")
                )
        );

        assertEquals("A valid conversation ID is required.", exception.getMessage());
        assertEquals(
                HttpStatus.BAD_REQUEST,
                controller.handleInvalidConversation(exception).getStatusCode()
        );
    }
}
