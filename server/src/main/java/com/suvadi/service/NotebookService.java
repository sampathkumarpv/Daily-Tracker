package com.suvadi.service;

import com.suvadi.domain.model.Notebook;
import com.suvadi.exception.LockedException;
import com.suvadi.domain.repository.NotebookRepository;
import com.suvadi.web.dto.CreateNotebookRequest;
import com.suvadi.web.dto.NotebookResponse;
import com.suvadi.web.dto.UpdateNotebookRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class NotebookService {

    private final NotebookRepository notebookRepo;

    public NotebookService(NotebookRepository notebookRepo) {
        this.notebookRepo = notebookRepo;
    }

    public List<NotebookResponse> findAll() {
        return notebookRepo.findAllByOrderByPosition().stream()
                .map(this::toResponse)
                .toList();
    }

    public NotebookResponse findById(Long id) {
        Notebook notebook = notebookRepo.findById(id).orElseThrow(() -> new NoSuchElementException("Notebook not found"));
        return toResponse(notebook);
    }

    public NotebookResponse create(CreateNotebookRequest req) {
        Notebook notebook = new Notebook();
        notebook.setName(req.name());
        notebook.setColor(req.color());
        notebook.setDescription(req.description());
        return toResponse(notebookRepo.save(notebook));
    }

    public NotebookResponse update(Long id, UpdateNotebookRequest req) {
        Notebook existing = notebookRepo.findById(id).orElseThrow(() -> new NoSuchElementException("Notebook not found"));

        // A locked notebook accepts only an unlock request; any content change must wait until it is unlocked
        boolean changesContent = req.name() != null || req.color() != null || req.description() != null;
        if (existing.isLocked() && changesContent) {
            throw new LockedException("Notebook is locked. Unlock it to make changes.");
        }

        if (req.name() != null) existing.setName(req.name());
        if (req.color() != null) existing.setColor(req.color());
        if (req.description() != null) existing.setDescription(req.description());
        if (req.locked() != null) existing.setLocked(req.locked());
        existing.setUpdatedAt(System.currentTimeMillis());

        return toResponse(notebookRepo.save(existing));
    }

    public void delete(Long id) {
        Notebook existing = notebookRepo.findById(id).orElseThrow(() -> new NoSuchElementException("Notebook not found"));
        if (existing.isLocked()) {
            throw new LockedException("Notebook is locked. Unlock it before deleting.");
        }
        notebookRepo.delete(existing);
    }

    private NotebookResponse toResponse(Notebook notebook) {
        return new NotebookResponse(
            notebook.getId(),
            notebook.getName(),
            notebook.getColor(),
            notebook.getDescription(),
            notebook.isLocked()
        );
    }
}
