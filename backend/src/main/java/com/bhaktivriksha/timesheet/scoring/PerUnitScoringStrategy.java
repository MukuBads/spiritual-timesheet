package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalTime;

@Component
public class PerUnitScoringStrategy implements ScoringStrategy {
    @Override
    public ScoringType supports() { return ScoringType.PER_UNIT; }

    @Override
    public BigDecimal calculate(Activity activity, BigDecimal numericValue, Boolean booleanValue, LocalTime timeValue) {
        if (numericValue == null || numericValue.compareTo(BigDecimal.ZERO) <= 0) return BigDecimal.ZERO;
        Object raw = activity.getScoringConfig().getOrDefault("pointsPerUnit", 1);
        BigDecimal perUnit = new BigDecimal(raw.toString());
        BigDecimal pts = numericValue.multiply(perUnit).setScale(2, RoundingMode.HALF_UP);
        return pts.min(activity.getMaxPoints());
    }
}
