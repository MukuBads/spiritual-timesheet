package com.bhaktivriksha.timesheet.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "sadhana_entry_items", uniqueConstraints = @UniqueConstraint(columnNames = {"entry_id", "activity_id"}))
public class SadhanaEntryItem {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "entry_id", nullable = false)
    private SadhanaEntry entry;

    @Column(name = "activity_id", nullable = false)
    private UUID activityId;

    @Column(name = "numeric_value", precision = 8, scale = 2)
    private BigDecimal numericValue;

    @Column(name = "boolean_value")
    private Boolean booleanValue;

    @Column(name = "time_value")
    private LocalTime timeValue;

    @Column(name = "points_awarded", nullable = false, precision = 6, scale = 2)
    private BigDecimal pointsAwarded = BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public SadhanaEntry getEntry() { return entry; }
    public void setEntry(SadhanaEntry entry) { this.entry = entry; }
    public UUID getActivityId() { return activityId; }
    public void setActivityId(UUID activityId) { this.activityId = activityId; }
    public BigDecimal getNumericValue() { return numericValue; }
    public void setNumericValue(BigDecimal numericValue) { this.numericValue = numericValue; }
    public Boolean getBooleanValue() { return booleanValue; }
    public void setBooleanValue(Boolean booleanValue) { this.booleanValue = booleanValue; }
    public LocalTime getTimeValue() { return timeValue; }
    public void setTimeValue(LocalTime timeValue) { this.timeValue = timeValue; }
    public BigDecimal getPointsAwarded() { return pointsAwarded; }
    public void setPointsAwarded(BigDecimal pointsAwarded) { this.pointsAwarded = pointsAwarded; }
}
