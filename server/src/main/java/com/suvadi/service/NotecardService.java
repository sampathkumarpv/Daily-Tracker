package com.suvadi.service;

import com.suvadi.domain.model.CheckItem;
import com.suvadi.domain.model.Notebook;
import com.suvadi.domain.model.Notecard;
import com.suvadi.exception.LockedException;
import com.suvadi.domain.repository.CheckItemRepository;
import com.suvadi.domain.repository.NotebookRepository;
import com.suvadi.domain.repository.NotecardRepository;
import com.suvadi.web.dto.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class NotecardService {

    private final NotecardRepository notecardRepo;
    private final CheckItemRepository checkItemRepo;
    private final NotebookRepository notebookRepo;

    public NotecardService(NotecardRepository notecardRepo, CheckItemRepository checkItemRepo,
                           NotebookRepository notebookRepo) {
        this.notecardRepo = notecardRepo;
        this.checkItemRepo = checkItemRepo;
        this.notebookRepo = notebookRepo;
    }

    public List<NotecardResponse> findAll() {
        return notecardRepo.findAllByOrderByPosition().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<NotecardResponse> findByNotebook(Long notebookId) {
        return notecardRepo.findAllByNotebookIdOrderByPosition(notebookId).stream()
                .map(this::toResponse)
                .toList();
    }

    public NotecardResponse findById(Long id) {
        Notecard nc = notecardRepo.findById(id).orElseThrow(() -> new NoSuchElementException("Notecard not found"));
        return toResponse(nc);
    }

    public NotecardResponse create(CreateNotecardRequest req) {
        Notebook notebook = notebookRepo.findById(req.notebookId()).orElseThrow(() -> new NoSuchElementException("Notebook not found"));
        if (notebook.isLocked()) {
            throw new LockedException("Notebook is locked. Unlock it to add cards.");
        }

        Notecard nc = new Notecard();
        nc.setNotebookId(req.notebookId());
        nc.setTitle(req.title());
        nc.setContent(req.content());
        nc.setBody(req.body());
        nc.setCodeBlock(req.codeBlock());
        nc.setReminder(req.reminder());
        nc.setTint(req.tint());
        nc = notecardRepo.save(nc);

        final Long notecardId = nc.getId();
        List<CheckItem> items = new java.util.ArrayList<>();
        for (int i = 0; i < req.checkItems().size(); i++) {
            CheckItemRequest item = req.checkItems().get(i);
            CheckItem ci = new CheckItem();
            ci.setNotecardId(notecardId);
            ci.setText(item.text());
            ci.setDone(item.done());
            ci.setPosition(i);
            items.add(checkItemRepo.save(ci));
        }
        return toResponse(nc, items);
    }

    public NotecardResponse update(Long id, UpdateNotecardRequest req) {
        Notecard nc = notecardRepo.findById(id).orElseThrow(() -> new NoSuchElementException("Notecard not found"));

        // Locked cards (or cards in a locked notebook) accept only an unlock request, not content changes
        boolean changesContent = req.title() != null || req.content() != null || req.body() != null
                || req.codeBlock() != null || req.reminder() != null || req.tint() != null || req.checkItems() != null;
        if (changesContent && isLocked(nc)) {
            throw new LockedException("This notecard is locked. Unlock it to make changes.");
        }

        if (req.locked() != null) nc.setLocked(req.locked());
        if (req.title() != null) nc.setTitle(req.title());
        if (req.content() != null) nc.setContent(req.content());
        if (req.body() != null) nc.setBody(req.body());
        if (req.codeBlock() != null) nc.setCodeBlock(req.codeBlock());
        if (req.reminder() != null) nc.setReminder(req.reminder());
        if (req.tint() != null) nc.setTint(req.tint());
        nc.setUpdatedAt(System.currentTimeMillis());
        nc = notecardRepo.save(nc);

        List<CheckItem> items;
        if (req.checkItems() != null) {
            checkItemRepo.deleteAllByNotecardId(id);
            items = new java.util.ArrayList<>();
            for (int i = 0; i < req.checkItems().size(); i++) {
                CheckItemRequest item = req.checkItems().get(i);
                CheckItem ci = new CheckItem();
                ci.setNotecardId(id);
                ci.setText(item.text());
                ci.setDone(item.done());
                ci.setPosition(i);
                items.add(checkItemRepo.save(ci));
            }
        } else {
            items = checkItemRepo.findAllByNotecardIdOrderByPosition(id);
        }

        return toResponse(nc, items);
    }

    public NotecardResponse toggleCheckItem(Long notecardId, Long itemId) {
        Notecard nc = notecardRepo.findById(notecardId).orElseThrow(() -> new NoSuchElementException("Notecard not found"));
        if (isLocked(nc)) {
            throw new LockedException("This notecard is locked. Unlock it to make changes.");
        }
        CheckItem item = checkItemRepo.findById(itemId).orElseThrow(() -> new NoSuchElementException("CheckItem not found"));
        if (!item.getNotecardId().equals(notecardId)) {
            throw new IllegalArgumentException("CheckItem does not belong to notecard");
        }
        item.setDone(!item.getDone());
        checkItemRepo.save(item);
        return findById(notecardId);
    }

    public void delete(Long id) {
        Notecard nc = notecardRepo.findById(id).orElseThrow(() -> new NoSuchElementException("Notecard not found"));
        if (isLocked(nc)) {
            throw new LockedException("This notecard is locked. Unlock it before deleting.");
        }
        checkItemRepo.deleteAllByNotecardId(id);
        notecardRepo.delete(nc);
    }

    /** A card is locked on its own, or because its notebook is locked. */
    boolean isLocked(Notecard nc) {
        if (nc.isLocked()) return true;
        return notebookRepo.findById(nc.getNotebookId()).map(Notebook::isLocked).orElse(false);
    }

    private NotecardResponse toResponse(Notecard nc) {
        return toResponse(nc, null);
    }

    private NotecardResponse toResponse(Notecard nc, List<CheckItem> items) {
        List<CheckItem> checkItems = items != null ? items : checkItemRepo.findAllByNotecardIdOrderByPosition(nc.getId());
        var notebook = notebookRepo.findById(nc.getNotebookId()).orElse(null);

        String dateStr = Instant.ofEpochMilli(nc.getCreatedAt())
                .atZone(ZoneId.systemDefault())
                .format(DateTimeFormatter.ofPattern("MMM d"));

        return new NotecardResponse(
            nc.getId(),
            nc.getNotebookId(),
            notebook != null ? notebook.getName() : "",
            nc.getTitle(),
            nc.getContent(),
            nc.getBody(),
            nc.getCodeBlock(),
            nc.getReminder(),
            nc.getTint(),
            checkItems.stream().map(ci -> new CheckItemDto(ci.getId(), ci.getText(), ci.getDone())).toList(),
            List.of(),
            dateStr,
            nc.isLocked(),
            notebook != null && notebook.isLocked()
        );
    }
}
