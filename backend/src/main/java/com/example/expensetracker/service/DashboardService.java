package com.example.expensetracker.service;

import com.example.expensetracker.dto.CategoryBreakdownDto;
import com.example.expensetracker.dto.DashboardSummaryDto;
import com.example.expensetracker.dto.MonthlyTrendDto;

import java.util.List;

public interface DashboardService {

    DashboardSummaryDto getSummary(String monthKey);

    List<CategoryBreakdownDto> getCategoryBreakdown(String monthKey, String type);

    List<MonthlyTrendDto> getMonthlyTrends(String endMonthKey, Integer monthsCount);
}
