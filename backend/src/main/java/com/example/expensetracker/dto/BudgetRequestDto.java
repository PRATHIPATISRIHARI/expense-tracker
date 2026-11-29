package com.example.expensetracker.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public class BudgetRequestDto {

    @NotBlank(message = "Category is required")
    private String category;

    @NotNull(message = "Monthly limit is required")
    @DecimalMin(value = "0.00", message = "Budget limit must be non-negative")
    private BigDecimal monthlyLimit;

    @NotBlank(message = "Month key is required in format YYYY-MM")
    @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "Month key must be formatted as YYYY-MM (e.g. 2026-11)")
    private String monthKey;

    public BudgetRequestDto() {
    }

    public BudgetRequestDto(String category, BigDecimal monthlyLimit, String monthKey) {
        this.category = category;
        this.monthlyLimit = monthlyLimit;
        this.monthKey = monthKey;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public BigDecimal getMonthlyLimit() {
        return monthlyLimit;
    }

    public void setMonthlyLimit(BigDecimal monthlyLimit) {
        this.monthlyLimit = monthlyLimit;
    }

    public String getMonthKey() {
        return monthKey;
    }

    public void setMonthKey(String monthKey) {
        this.monthKey = monthKey;
    }
}
