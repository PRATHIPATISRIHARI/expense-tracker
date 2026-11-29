package com.example.expensetracker.dto;

import java.math.BigDecimal;

public class DashboardSummaryDto {

    private String monthKey;
    private BigDecimal totalBalance;
    private BigDecimal monthlyIncome;
    private BigDecimal monthlyExpenses;
    private BigDecimal monthlySavings;
    private Double savingsRate;
    private Long transactionCount;

    // Changes compared to previous month
    private Double incomeDeltaPct;
    private Double expenseDeltaPct;
    private Double savingsDeltaPct;

    public DashboardSummaryDto() {
    }

    public DashboardSummaryDto(String monthKey, BigDecimal totalBalance, BigDecimal monthlyIncome, BigDecimal monthlyExpenses, BigDecimal monthlySavings, Double savingsRate, Long transactionCount, Double incomeDeltaPct, Double expenseDeltaPct, Double savingsDeltaPct) {
        this.monthKey = monthKey;
        this.totalBalance = totalBalance;
        this.monthlyIncome = monthlyIncome;
        this.monthlyExpenses = monthlyExpenses;
        this.monthlySavings = monthlySavings;
        this.savingsRate = savingsRate;
        this.transactionCount = transactionCount;
        this.incomeDeltaPct = incomeDeltaPct;
        this.expenseDeltaPct = expenseDeltaPct;
        this.savingsDeltaPct = savingsDeltaPct;
    }

    public String getMonthKey() {
        return monthKey;
    }

    public void setMonthKey(String monthKey) {
        this.monthKey = monthKey;
    }

    public BigDecimal getTotalBalance() {
        return totalBalance;
    }

    public void setTotalBalance(BigDecimal totalBalance) {
        this.totalBalance = totalBalance;
    }

    public BigDecimal getMonthlyIncome() {
        return monthlyIncome;
    }

    public void setMonthlyIncome(BigDecimal monthlyIncome) {
        this.monthlyIncome = monthlyIncome;
    }

    public BigDecimal getMonthlyExpenses() {
        return monthlyExpenses;
    }

    public void setMonthlyExpenses(BigDecimal monthlyExpenses) {
        this.monthlyExpenses = monthlyExpenses;
    }

    public BigDecimal getMonthlySavings() {
        return monthlySavings;
    }

    public void setMonthlySavings(BigDecimal monthlySavings) {
        this.monthlySavings = monthlySavings;
    }

    public Double getSavingsRate() {
        return savingsRate;
    }

    public void setSavingsRate(Double savingsRate) {
        this.savingsRate = savingsRate;
    }

    public Long getTransactionCount() {
        return transactionCount;
    }

    public void setTransactionCount(Long transactionCount) {
        this.transactionCount = transactionCount;
    }

    public Double getIncomeDeltaPct() {
        return incomeDeltaPct;
    }

    public void setIncomeDeltaPct(Double incomeDeltaPct) {
        this.incomeDeltaPct = incomeDeltaPct;
    }

    public Double getExpenseDeltaPct() {
        return expenseDeltaPct;
    }

    public void setExpenseDeltaPct(Double expenseDeltaPct) {
        this.expenseDeltaPct = expenseDeltaPct;
    }

    public Double getSavingsDeltaPct() {
        return savingsDeltaPct;
    }

    public void setSavingsDeltaPct(Double savingsDeltaPct) {
        this.savingsDeltaPct = savingsDeltaPct;
    }
}
