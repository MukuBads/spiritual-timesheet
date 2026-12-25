package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@Component
public class TieredScoringStrategy implements ScoringStrategy {
    @Override
    public ScoringType supports() { return ScoringType.TIERED; }

    @Override
    @SuppressWarnings("unchecked")
    public BigDecimal calculate(Activity activity, BigDecimal numericValue, Boolean booleanValue, LocalTime timeValue) {
        if (numericValue == null) return BigDecimal.ZERO;
        Object tiersObj = activity.getScoringConfig().get("tiers");
        if (!(tiersObj instanceof List<?> tiers)) return BigDecimal.ZERO;
        BigDecimal best = BigDecimal.ZERO;
        for (Object o : tiers) {
            if (o instanceof Map<?, ?> m) {
                BigDecimal min = new BigDecimal(String.valueOf(m.get("min")));
                BigDecimal pts = new BigDecimal(String.valueOf(m.get("points")));
                if (numericValue.compareTo(min) >= 0 && pts.compareTo(best) > 0) {
                    best = pts;
                }
            }
        }
        return best.min(activity.getMaxPoints());
    }
}
