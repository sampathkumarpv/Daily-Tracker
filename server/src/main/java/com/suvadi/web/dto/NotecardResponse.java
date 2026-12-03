package com.suvadi.web.dto;

import java.util.List;

public record NotecardResponse(
    Long id,
    Long notebookId,
    String notebookName,
    String title,
    String content,
    String body,  // TipTap JSON document
    String codeBlock,
    String reminder,
    String tint,
    List<CheckItemDto> checkItems,
    List<String> attachments,
    String date,
    boolean locked,           // this card's own lock
    boolean notebookLocked    // its notebook is locked, which locks every card in it
) {
    public NotecardResponse {
        if (attachments == null) attachments = List.of();
    }
}
