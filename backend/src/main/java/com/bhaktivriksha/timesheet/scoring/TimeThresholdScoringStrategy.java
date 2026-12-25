package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalTime;

@Component
public class TimeThresholdScoringStrategy implements ScoringStrategy {
    @Override
    public ScoringType supports() { return ScoringType.TIME_BEFORE; }

    @Override
    public BigDecimal calculate(Activity activity, BigDecimal numericValue, Boolean booleanValue, LocalTime timeValue) {
        if (timeValue == null) return BigDecimal.ZERO;
        String cutoffStr = String.valueOf(activity.getScoringConfig().getOrDefault("cutoffTime", "05:30"));
        LocalTime cutoff = LocalTime.parse(cutoffStr);
        if (!timeValue.isAfter(cutoff)) {
            Object raw = activity.getScoringConfig().getOrDefault("points", activity.getMaxPoints());
            return new BigDecimal(raw.toString()).min(activity.getMaxPoints());
        }
        return BigDecimal.ZERO;
    }
}
