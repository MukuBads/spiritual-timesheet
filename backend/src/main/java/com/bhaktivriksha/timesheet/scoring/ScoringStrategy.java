package com.bhaktivriksha.timesheet.scoring;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import java.math.BigDecimal;
import java.time.LocalTime;

public interface ScoringStrategy {
    ScoringType supports();
    BigDecimal calculate(Activity activity, BigDecimal numericValue, Boolean booleanValue, LocalTime timeValue);
}
