package com.example.expensetracker.dto;

import java.math.BigDecimal;

public class MonthlyTrendDto {

    private String monthKey; // e.g. "2026-11"
    private String label;    // e.g. "Nov"
    private BigDecimal income;
    private BigDecimal expenses;
    private BigDecimal savings;

    public MonthlyTrendDto() {
    }

    public MonthlyTrendDto(String monthKey, String label, BigDecimal income, BigDecimal expenses, BigDecimal savings) {
        this.monthKey = monthKey;
        this.label = label;
        this.income = income;
        this.expenses = expenses;
        this.savings = savings;
    }

    public String getMonthKey() {
        return monthKey;
    }

    public void setMonthKey(String monthKey) {
        this.monthKey = monthKey;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public BigDecimal getIncome() {
        return income;
    }

    public void setIncome(BigDecimal income) {
        this.income = income;
    }

    public BigDecimal getExpenses() {
        return expenses;
    }

    public void setExpenses(BigDecimal expenses) {
        this.expenses = expenses;
    }

    public BigDecimal getSavings() {
        return savings;
    }

    public void setSavings(BigDecimal savings) {
        this.savings = savings;
    }
}
