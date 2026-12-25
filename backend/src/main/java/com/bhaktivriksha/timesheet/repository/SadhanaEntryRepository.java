package com.bhaktivriksha.timesheet.repository;

import com.bhaktivriksha.timesheet.domain.SadhanaEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SadhanaEntryRepository extends JpaRepository<SadhanaEntry, UUID> {
    Optional<SadhanaEntry> findByUserIdAndEntryDate(UUID userId, LocalDate entryDate);
    Page<SadhanaEntry> findByUserIdAndEntryDateBetweenOrderByEntryDateDesc(UUID userId, LocalDate from, LocalDate to, Pageable pageable);
    List<SadhanaEntry> findByUserIdOrderByEntryDateDesc(UUID userId);

    @Query("SELECT e FROM SadhanaEntry e JOIN User u ON e.userId = u.id WHERE u.groupId = :groupId AND e.entryDate BETWEEN :from AND :to ORDER BY e.entryDate DESC")
    Page<SadhanaEntry> findByGroupAndDateRange(UUID groupId, LocalDate from, LocalDate to, Pageable pageable);
}
