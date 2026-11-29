package com.example.expensetracker.service;

import com.example.expensetracker.dto.BudgetRequestDto;
import com.example.expensetracker.dto.BudgetResponseDto;

import java.util.List;

public interface BudgetService {

    BudgetResponseDto createOrUpdateBudget(BudgetRequestDto requestDto);

    List<BudgetResponseDto> getBudgetsByMonth(String monthKey);

    BudgetResponseDto updateBudget(Long id, BudgetRequestDto requestDto);

    void deleteBudget(Long id);
}
