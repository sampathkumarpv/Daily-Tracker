package com.suvadi.domain.repository;

import com.suvadi.domain.model.TaskNotecard;
import com.suvadi.domain.model.TaskNotecardId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskNotecardRepository extends JpaRepository<TaskNotecard, TaskNotecardId> {
    List<TaskNotecard> findAllByIdTaskId(Long taskId);
    long countByIdTaskId(Long taskId);
    void deleteByIdTaskIdAndIdNotecardId(Long taskId, Long notecardId);
}
