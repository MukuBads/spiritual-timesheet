package com.bhaktivriksha.timesheet.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {
    @GetMapping({"/login", "/register", "/dashboard", "/history", "/leader", "/admin"})
    public String forward() {
        return "forward:/index.html";
    }
}
