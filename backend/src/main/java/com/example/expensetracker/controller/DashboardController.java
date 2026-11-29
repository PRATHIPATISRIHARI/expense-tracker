package com.example.expensetracker.controller;

import com.example.expensetracker.dto.CategoryBreakdownDto;
import com.example.expensetracker.dto.DashboardSummaryDto;
import com.example.expensetracker.dto.MonthlyTrendDto;
import com.example.expensetracker.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getSummary(@RequestParam(required = false) String monthKey) {
        DashboardSummaryDto summary = dashboardService.getSummary(monthKey);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/category-breakdown")
    public ResponseEntity<List<CategoryBreakdownDto>> getCategoryBreakdown(
            @RequestParam(required = false) String monthKey,
            @RequestParam(required = false, defaultValue = "expense") String type
    ) {
        List<CategoryBreakdownDto> breakdown = dashboardService.getCategoryBreakdown(monthKey, type);
        return ResponseEntity.ok(breakdown);
    }

    @GetMapping("/monthly-trends")
    public ResponseEntity<List<MonthlyTrendDto>> getMonthlyTrends(
            @RequestParam(required = false) String endMonthKey,
            @RequestParam(required = false, defaultValue = "6") Integer count
    ) {
        List<MonthlyTrendDto> trends = dashboardService.getMonthlyTrends(endMonthKey, count);
        return ResponseEntity.ok(trends);
    }
}
