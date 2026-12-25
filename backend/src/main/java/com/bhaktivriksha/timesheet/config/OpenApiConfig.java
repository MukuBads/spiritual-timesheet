package com.bhaktivriksha.timesheet.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI timesheetOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Spiritual Timesheet API")
                .version("1.0.0")
                .description("Bhakti Vriksha Sadhana Tracker REST API"));
    }
}
