package com.example.expensetracker.controller;

import com.example.expensetracker.dto.BudgetRequestDto;
import com.example.expensetracker.dto.BudgetResponseDto;
import com.example.expensetracker.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    public ResponseEntity<BudgetResponseDto> createBudget(@Valid @RequestBody BudgetRequestDto requestDto) {
        boolean isNew = budgetService.getBudgetsByMonth(requestDto.getMonthKey()).stream()
                .noneMatch(b -> b.getCategory().equalsIgnoreCase(requestDto.getCategory().trim()));
        BudgetResponseDto response = budgetService.createOrUpdateBudget(requestDto);
        return new ResponseEntity<>(response, isNew ? HttpStatus.CREATED : HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponseDto>> getBudgets(@RequestParam(required = false) String monthKey) {
        List<BudgetResponseDto> response = budgetService.getBudgetsByMonth(monthKey);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetResponseDto> updateBudget(
            @PathVariable Long id,
            @Valid @RequestBody BudgetRequestDto requestDto
    ) {
        BudgetResponseDto response = budgetService.updateBudget(id, requestDto);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id) {
        budgetService.deleteBudget(id);
        return ResponseEntity.noContent().build();
    }
}
