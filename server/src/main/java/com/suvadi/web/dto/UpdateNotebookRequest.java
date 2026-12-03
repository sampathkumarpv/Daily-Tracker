package com.suvadi.web.dto;

public record UpdateNotebookRequest(
    String name,
    String color,
    String description,
    Boolean locked
) {}
