package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalTime;

@Component
public class BooleanScoringStrategy implements ScoringStrategy {
    @Override
    public ScoringType supports() { return ScoringType.BOOLEAN; }

    @Override
    public BigDecimal calculate(Activity activity, BigDecimal numericValue, Boolean booleanValue, LocalTime timeValue) {
        if (!Boolean.TRUE.equals(booleanValue)) return BigDecimal.ZERO;
        Object raw = activity.getScoringConfig().getOrDefault("points", activity.getMaxPoints());
        return new BigDecimal(raw.toString()).min(activity.getMaxPoints());
    }
}
