package com.suvadi.web.dto;

public record CreateProjectRequest(
    String name,
    Long topicId,
    String description
) {}
