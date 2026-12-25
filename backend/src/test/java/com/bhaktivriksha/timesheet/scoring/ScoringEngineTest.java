package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class ScoringEngineTest {
    private final ScoringEngine engine = new ScoringEngine(List.of(
            new PerUnitScoringStrategy(),
            new BooleanScoringStrategy(),
            new TimeThresholdScoringStrategy(),
            new TieredScoringStrategy()
    ));

    @Test
    void perUnitCapsAtMaxPoints() {
        Activity a = new Activity();
        a.setScoringType(ScoringType.PER_UNIT);
        a.setScoringConfig(Map.of("pointsPerUnit", 2.5));
        a.setMaxPoints(new BigDecimal("40.00"));

        assertThat(engine.score(a, new BigDecimal("16"), null, null)).isEqualByComparingTo("40.00");
        assertThat(engine.score(a, new BigDecimal("20"), null, null)).isEqualByComparingTo("40.00");
    }

    @Test
    void timeBeforeAwardsPointsOnlyOnOrBeforeCutoff() {
        Activity a = new Activity();
        a.setScoringType(ScoringType.TIME_BEFORE);
        a.setScoringConfig(Map.of("cutoffTime", "05:30", "points", 15));
        a.setMaxPoints(new BigDecimal("15.00"));

        assertThat(engine.score(a, null, null, LocalTime.of(5, 15))).isEqualByComparingTo("15.00");
        assertThat(engine.score(a, null, null, LocalTime.of(6, 0))).isEqualByComparingTo("0.00");
    }
}
