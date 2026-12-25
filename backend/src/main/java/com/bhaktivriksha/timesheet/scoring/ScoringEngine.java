package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Component
public class ScoringEngine {
    private final Map<ScoringType, ScoringStrategy> strategies = new EnumMap<>(ScoringType.class);

    public ScoringEngine(List<ScoringStrategy> strategyList) {
        for (ScoringStrategy s : strategyList) {
            strategies.put(s.supports(), s);
        }
    }

    public BigDecimal score(Activity activity, BigDecimal numericValue, Boolean booleanValue, LocalTime timeValue) {
        ScoringStrategy strategy = strategies.get(activity.getScoringType());
        if (strategy == null) {
            throw new IllegalStateException("No scoring strategy for " + activity.getScoringType());
        }
        return strategy.calculate(activity, numericValue, booleanValue, timeValue);
    }
}
