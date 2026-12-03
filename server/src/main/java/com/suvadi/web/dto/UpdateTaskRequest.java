package com.suvadi.web.dto;

// Null fields mean "leave unchanged". To remove an existing value, send the matching
// clear* flag as true (JSON null can't express that).
public record UpdateTaskRequest(
    String title,
    String tag,
    String status,
    String priority,
    String dueDate,
    String description,
    Long topicId,
    Long projectId,
    Boolean clearTopicId,
    Boolean clearProjectId,
    Boolean clearDueDate
) {}
